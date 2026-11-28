# Pagamento e confirmação — uma tentativa, um pedido

- **Contexto delimitado:** Pagamento e confirmação.
- **ADR:** [0001 — Uma chave por tentativa](adr/0001-pedido-idempotente.md).
- **Escala:** M, porque a recuperação da compra depende do contrato entre checkout e simulação.

## Contexto

O recorte começa na revisão do pagamento de um colecionador fictício autenticado, com carrinho preparado. Termina com a exibição do resultado confirmado ou recusado. O **Pedido** registra a tentativa e seu estado. Cada **Item** registra uma linha do pedido com quantidade e valores da ocasião. O **Recibo** comprova a compra confirmada com identificação da transação, itens, taxas e total.

## Fora de escopo

- Descoberta de NFTs, cadastro e edição de preços ou cupons.

## Critérios de aceitação (EARS)

| ID e padrão EARS | Critério observável | Frase de origem no Research e seção do README |
| --- | --- | --- |
| AC01 · Ubíquo | O sistema deve associar cada tentativa de compra a um único pedido. | R01 · “A mesma tentativa de compra tem um único pedido, mesmo quando a confirmação é acionada mais de uma vez.” [§3 · Pagamento e confirmação](../README.md#pagamento-e-confirmação) · [§5 · Contratos](../README.md#5-contratos-rest) |
| AC02 · Evento | Quando o pedido passar a confirmado, o sistema deve exibir seu recibo e retirar do carrinho uma única vez as quantidades compradas. | R02 · “Quando o pedido é confirmado, o colecionador vê sua confirmação e o carrinho perde somente os itens e as quantidades comprados.” [§3 · Pagamento e confirmação](../README.md#pagamento-e-confirmação) |
| AC03 · Estado | Enquanto o pedido estiver pendente, o sistema deve permitir que o titular retome o pagamento após refresh ou reconexão e veja a pendência do mesmo pedido. | R03 · “Enquanto o pedido estiver pendente, o colecionador deve poder voltar à compra e reencontrar o estado desse mesmo pedido.” [§3 · Pagamento e confirmação](../README.md#pagamento-e-confirmação) |
| AC04 · Recurso opcional | Onde a simulação de timeout pós-criação estiver disponível, o sistema deve recuperar, na retomada, o pedido criado antes da perda da resposta. | R04 · “Quando estiver habilitada a simulação de perda de resposta após a criação do pedido, a retomada deve levar ao pedido que já foi criado.” [§6 · Cenários determinísticos](../README.md#simulating-network-conditions-and-failures) |
| AC05 · Comportamento indesejado | Se o pagamento for recusado, então o sistema deve exibir a recusa e preservar os itens e quantidades do carrinho. | R05 · “Se o pagamento for recusado, o colecionador vê a recusa e os itens permanecem no carrinho.” [§3 · Pagamento e confirmação](../README.md#pagamento-e-confirmação) |

Dois detalhes do Research completam esses critérios. R06 define o conflito de AC01 — “Se a mesma tentativa for reapresentada com dados de compra diferentes, há um conflito.” R07 define o conteúdo de AC02 — “O recibo reproduz os dados da compra confirmada, inclusive itens, taxas e total da ocasião da compra.” O recibo continua reproduzindo esses valores após mudanças no catálogo. [§5 · Contratos](../README.md#5-contratos-rest) · [§3 · Telas e fluxos](../README.md#3-telas-e-fluxos) · [§3 · Pagamento e confirmação](../README.md#pagamento-e-confirmação)

## Contrato escolhido para a semana 6

As escolhas abaixo concretizam a [ADR 0001](adr/0001-pedido-idempotente.md). Os caminhos são relativos à base da API REST.

| Operação | Comportamento da simulação MSW |
| --- | --- |
| `POST /orders` com `Idempotency-Key` | A sessão fornece o titular. O primeiro envio grava o pedido pendente e devolve 201 com ID e estado. A mesma chave e o mesmo conteúdo do titular devolvem 200 com o mesmo ID e o estado atual, inclusive após recusa. Conteúdo divergente devolve 409 e preserva pedido e carrinho. |
| `GET /orders/:id` | Devolve o estado persistido e, se confirmado, o recibo da compra. ID inexistente ou de outro titular devolve 404. Cada usuário tem seu próprio espaço de chaves, pedidos e carrinho. |

O corpo congelado contém as linhas revisadas (ID do item de catálogo, quantidade e preço unitário), a taxa de rede e o total. O contrato transmite montantes em ETH como strings decimais, com até 18 casas. Para comparar conteúdo, ordenar as linhas pelo ID e converter os valores internamente em inteiros de wei. A ordem de campos e linhas é irrelevante. O pedido guarda também os nomes da ocasião. Uma leitura do recibo usa exclusivamente esse registro.

No primeiro clique, persistir a chave e o corpo juntos por titular antes de enviar. Ao voltar a `/checkout`, consultar o ID salvo ou, se a resposta se perdeu antes de salvá-lo, repetir o POST original. Um timeout mantém o resultado em aberto. Um 409 informa o conflito e conserva a tentativa original para recuperação. Apenas “Nova compra”, após confirmação ou recusa, permite gerar outra chave.

Em `src/checkout/`, React com TypeScript apresenta revisão, pendência, recusa e recibo usando componentes shadcn/ui e Tailwind. TanStack Router abre o checkout e o resultado por ID. TanStack Query envia a mutação e reconsulta o pedido pendente ao abrir a tela, reconectar e durante a espera. Axios transporta as chamadas REST. Incluir o titular nas chaves de cache e descartar os dados anteriores da tela ao trocar de conta. Ao receber confirmação, atualizar a visão do carrinho por leitura da simulação.

## Cenários de aceitação (BDD)

Na semana 6, executar cada cenário como um teste Playwright pelo navegador, com sessão e dados isolados. O MSW mantém pedido e carrinho em IndexedDB e aplica o desfecho configurado ao pedido pendente. Nos testes, a preparação controla o momento da resolução e pode suprimir apenas a primeira resposta de criação até o timeout do cliente. O teste aguarda estados observáveis. Nomes, valores e desfechos abaixo são dados de demonstração.

```gherkin
# language: pt
Funcionalidade: Confirmar e retomar uma tentativa de compra
  Contexto:
    Dado que Lia está autenticada e revisa 2 unidades de Aurora a 0,250 ETH cada
    E que seu carrinho contém essas 2 unidades e a taxa de rede da compra é 0,010 ETH

  @C01 @AC01 @AC02 @R01 @R02 @R06 @R07
  Cenário: Dois cliques produzem um pedido e um recibo com os valores da compra
    Quando Lia aciona a confirmação duas vezes antes da primeira resposta
    E a simulação acrescenta ao carrinho 1 Aurora e 1 Bruma após registrar o pedido
    E a simulação confirma o pagamento
    Então existe um único pedido para a tentativa de Lia
    E o recibo exibe a identificação da transação, 2 Aurora a 0,250 ETH, taxa de 0,010 ETH e total de 0,510 ETH
    Quando Lia reabre o resultado e o envio original é repetido
    Então o pedido e a identificação da transação continuam os mesmos
    E o carrinho contém exatamente 1 Aurora e 1 Bruma

  @C02 @AC01 @AC02 @AC03 @AC04 @R01 @R02 @R03 @R04
  Cenário: Um refresh recupera o pedido criado antes do timeout
    Dado que a perda da primeira resposta após a criação está habilitada
    Quando Lia confirma e a simulação grava um pedido pendente
    E o envio expira antes de a tela receber o ID
    Então Lia vê que o resultado ainda está em aberto e o carrinho contém 2 Aurora
    Quando Lia recarrega o checkout com a simulação ainda pendente
    Então a tela recupera o ID do pedido já gravado e mostra seu estado pendente
    Quando a simulação confirma esse pedido
    Então Lia vê o recibo de 0,510 ETH desse mesmo pedido e seu carrinho fica vazio
    E a simulação contém exatamente um pedido para a tentativa

  @C03 @AC01 @AC05 @R01 @R05
  Cenário: Uma recusa preserva o carrinho mesmo após retomar o resultado
    Dado que o desfecho configurado é recusa
    Quando Lia confirma o pagamento e a simulação recusa o pedido
    Então Lia vê a recusa, sem recibo, e o carrinho ainda contém exatamente 2 Aurora
    Quando Lia recarrega o resultado
    Então o mesmo pedido continua recusado e o carrinho ainda contém exatamente 2 Aurora
```

Em C01, registrar o primeiro POST real e enviar um segundo POST pelo navegador com o mesmo corpo e a mesma chave para comprovar o contrato mesmo se a interface bloquear o segundo clique. Reapresentar a chave com quantidade alterada e total correspondente deve retornar 409. Ler o pedido original novamente deve reproduzir o recibo inicial, inclusive se a preparação alterar o preço no catálogo. Em C02, comparar o ID recuperado com o que a simulação gravou antes de suprimir a resposta.

## Referência visual e execução

A referência para o pagamento é o [Figma do Desafio Frontend](https://www.figma.com/design/Ff0SksUi7UFtPWUO8kyNtw/Frontend-Challenge?node-id=0-1). Se os frames ou assets não estiverem acessíveis, registrar a limitação e usar uma interface própria, responsiva e acessível. Entregar uma demonstração local do recorte com lockfile, instruções de instalação e execução, e os três testes Playwright.
