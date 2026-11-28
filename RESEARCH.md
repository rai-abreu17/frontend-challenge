# Research — uma tentativa, um pedido

## Quem sente a dor

O colecionador do marketplace que está prestes a pagar pelos NFTs que escolheu.

## Em que momento ela aparece

Ao confirmar o pagamento, o colecionador pode acionar a confirmação duas vezes ou ficar sem resposta. Nesse momento, ainda não sabe se a primeira tentativa registrou a compra. Repetir a ação pode gerar uma compra adicional. Sair da tela para descobrir o resultado pode interromper o fluxo.

## O que essa pessoa diria, com as próprias palavras

> Já confirmei, mas a tela não respondeu. Se eu tentar de novo, vou comprar duas vezes?

*Fala reconstruída a partir do enunciado.*

## O que isso custa hoje

O custo potencial de um pedido duplicado é o valor integral da compra adicional, incluindo a taxa de rede. Num exemplo ilustrativo de 0,500 ETH em itens mais 0,010 ETH de taxa, a compra adicional custaria 0,510 ETH. Verificar a cobrança e retomar a compra consome tempo. O enunciado não quantifica a frequência, o tempo de verificação ou a perda média.

## O que já foi tentado

O enunciado cita o clique repetido e o reenvio após a falta de resposta. São reações possíveis do colecionador. O relato do exercício não traz tentativas anteriores de corrigir o problema.

## Ligação com a semana 5

A dor pertence ao contexto [Pagamento e confirmação](GLOSSARIO.md#pagamento-e-confirmação--srccheckout). O pedido registra o resultado e o recibo comprova a compra confirmada. O carrinho ajuda o colecionador a verificar quais itens ainda estão por comprar.

## Frases de referência

| ID | O que precisa acontecer | Origem no enunciado |
| --- | --- | --- |
| R01 | A mesma tentativa de compra tem um único pedido, mesmo quando a confirmação é acionada mais de uma vez. | [§3 · Pagamento e confirmação](README.md#pagamento-e-confirmação) · «Impedir pedidos duplicados em cliques repetidos ou reenvios após timeout.» [§5 · Contratos](README.md#5-contratos-rest) · «a mesma tentativa deve recuperar o mesmo pedido». |
| R02 | Quando o pedido é confirmado, o colecionador vê sua confirmação e o carrinho perde somente os itens e as quantidades comprados. | [§3 · Pagamento e confirmação](README.md#pagamento-e-confirmação) · «Exibir a confirmação somente para pedido efetivamente confirmado na simulação.» e «após confirmação, remover do carrinho apenas os itens e quantidades comprados.» |
| R03 | Enquanto o pedido estiver pendente, o colecionador deve poder voltar à compra e reencontrar o estado desse mesmo pedido. | [§3 · Pagamento e confirmação](README.md#pagamento-e-confirmação) · «Representar pedido pendente, confirmado e recusado, com recuperação após refresh ou reconexão.» |
| R04 | Quando estiver habilitada a simulação de perda de resposta após a criação do pedido, a retomada deve levar ao pedido que já foi criado. | [§6 · Cenários determinísticos](README.md#simulating-network-conditions-and-failures) · «timeout após criação do pedido, com recuperação por idempotência». |
| R05 | Se o pagamento for recusado, o colecionador vê a recusa e os itens permanecem no carrinho. | [§3 · Pagamento e confirmação](README.md#pagamento-e-confirmação) · «Preservar os itens em falhas» e «Representar pedido pendente, confirmado e recusado». |
| R06 | Se a mesma tentativa for reapresentada com dados de compra diferentes, há um conflito. | [§5 · Contratos](README.md#5-contratos-rest) · «reutilizar a chave com conteúdo diferente deve gerar conflito». |
| R07 | O recibo reproduz os dados da compra confirmada, inclusive itens, taxas e total da ocasião da compra. | [§3 · Telas e fluxos](README.md#3-telas-e-fluxos) · «Resultado, identificação da transação, itens, taxas e total». [§3 · Pagamento e confirmação](README.md#pagamento-e-confirmação) · «Alterações posteriores no catálogo não podem modificar seus valores.» |

## Recorte e perguntas

O recorte começa com um colecionador autenticado, um carrinho preparado e uma compra pronta para revisão. Termina quando o colecionador vê a confirmação ou a recusa do pedido. Inclui repetição da confirmação e retomada depois de perder a resposta. A descoberta de NFTs, o cadastro, a alteração de preços e o tratamento de cupons pertencem a outros recortes deste exercício.

- Quando é seguro tratar uma confirmação como uma nova tentativa? Qualquer nova compra precisa ser uma ação explícita do colecionador. A repetição da mesma confirmação mantém a tentativa em andamento.
- O enunciado especifica mensagens de confirmação e recusa, prazo para resolução da pendência ou a duração do cenário sem resposta? A redação da tela e os tempos de demonstração são decisões do recorte.
