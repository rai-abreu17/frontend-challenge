# Checkout local da semana 6

A demonstração começa com Lia autenticada, duas unidades de Aurora a 0,250 ETH cada e uma taxa de rede de 0,010 ETH. O total revisado é **0,510 ETH**. A ADR 0001 orienta a persistência da tentativa e a especificação define os cenários executados. [ADR 0001](docs/adr/0001-pedido-idempotente.md) · [Especificação](docs/pedido-idempotente-spec.md)

## Abrir a demonstração

Na raiz do projeto, use Node.js 22.x a partir de 22.13, ou Node.js 24 ou superior e npm. O lockfile fixa as versões da entrega.

```sh
npm ci
npm run dev
```

Abra [o checkout local](http://127.0.0.1:5173/checkout). Se a porta estiver ocupada, use o endereço informado pelo Vite e acrescente `/checkout`. As fontes, a arte e o worker da simulação são servidos pela própria aplicação.

1. Confira os valores e selecione **Confirmar pagamento**. A tela abre o pedido pendente. Na demonstração, a primeira consulta após 3,5 segundos aplica o desfecho configurado e a tela mostra o resultado.
2. Abra **Carrinho atual** para consultar as quantidades. A confirmação exibe o recibo e desconta as unidades compradas. Na recusa, as unidades continuam no carrinho.
3. Para reproduzir uma recusa ou um timeout, abra **Simulação local** antes de confirmar. Com a perda da resposta habilitada, o cliente expira em 3 segundos. Use **Retomar pagamento** ou recarregue o checkout. O mesmo pedido pode já estar confirmado quando a retomada acontecer.
4. Após um desfecho terminal, **Nova compra** volta à revisão do carrinho restante. O próximo envio recebe outra chave. O seletor no cabeçalho permite experimentar a conta fictícia de Rui, com seu próprio carrinho. Um novo perfil de navegador começa com os dados iniciais.

Para servir o build localmente, execute `npm run build` e depois `npm run preview`. Abra o endereço indicado e use o caminho `/checkout`.

## Como a tentativa é recuperada

- O cliente grava a chave e o corpo revisado em uma transação IndexedDB antes de chamar a API. A transação de leitura e escrita por titular serializa cliques simultâneos. Um erro na gravação impede o POST. A retomada consulta o ID conhecido ou repete o corpo congelado com a chave original. [Tentativa ativa](src/checkout/attempts.ts)
- O MSW resolve o titular pelo token da sessão fictícia. O índice composto único reúne titular e chave. O POST consulta esse índice e grava o pedido com suas linhas na mesma transação. A perda de resposta é aplicada após o commit e somente na criação. A comparação ordena as linhas pelo ID e normaliza os montantes em wei com `bigint`. [Repositório](src/checkout/simulation/orders.ts) · [Contrato monetário](src/checkout/model.ts)
- A primeira confirmação grava, na mesma transação, o estado, o recibo, a identificação da transação e o carrinho atualizado. As consultas seguintes leem esse registro. O recibo conserva nomes, quantidades, preços, taxa e total mesmo após alterações no catálogo. A recusa grava apenas o estado do pedido. [Simulação REST](src/checkout/simulation/worker.ts)
- Os caminhos da interface são `/checkout` e `/checkout/:orderId`. TanStack Query consulta o pedido na abertura, na reconexão e a cada 500 ms enquanto pendente. As chaves de consulta incluem o titular. A troca de conta reinicia a tela e o cache. A confirmação solicita uma nova leitura de `GET /api/cart`. [Checkout](src/checkout/Checkout.tsx) · [Resultado](src/checkout/Result.tsx)

Os bancos IndexedDB pertencem à origem e ao perfil do navegador. Limpar os dados do site apaga pedidos, tentativas e carrinhos da demonstração.

## Executar as verificações

```sh
npm run typecheck
npm run lint
npm run build
npm run test:e2e
npm run report
```

O Playwright inicia o servidor local na porta 4179 e abre um contexto Chromium isolado por cenário. Se a instalação do Playwright em outra máquina ainda precisar do navegador, execute `npx playwright install chromium` uma vez. O comando `npm run report` abre o relatório HTML gerado em [playwright-report/index.html](playwright-report/index.html). O trace fica anexado ao relatório quando um cenário falha.

Os testes exercitam a interface e a API pelo navegador. A preparação pode acrescentar unidades, alterar o catálogo, observar o ID gravado e liberar um pagamento pendente. Esse controle de tempo pertence à suíte de testes. [Cenários Playwright](tests/checkout.spec.ts) · [Preparação determinística](tests/simulation-control.ts)

## Referência visual

O acesso aos frames e à captura no Figma foi recusado para a conta disponível. A interface própria usa componentes Card e Button adaptados de shadcn/ui, Tailwind, fontes locais e gravuras generativas em canvas. O checkout acomoda telas estreitas e oferece navegação por teclado, foco visível e avisos de estado. [Referência solicitada](https://www.figma.com/design/Ff0SksUi7UFtPWUO8kyNtw/Frontend-Challenge?node-id=0-1) · [Card](https://ui.shadcn.com/r/styles/new-york-v4/card.json) · [Button](https://ui.shadcn.com/r/styles/new-york-v4/button.json)


## Resultado da execução local

Em 28 de novembro de 2026, a suíte final passou nos três cenários em Chromium com Playwright 1.57.0, sem retries, em 58,3 segundos. O ambiente usou Node.js 26.13.1 e npm 11.14.1. O relatório contém as capturas de recibo, timeout e recusa no celular. A política `retain-on-failure` descartou os traces da execução aprovada.

| Cenário | Resultado observado |
| --- | --- |
| C01 · AC01 e AC02 | O primeiro POST devolveu 201. A repetição devolveu 200 com o mesmo ID e conteúdo divergente devolveu 409. O recibo de 0,510 ETH e o ID da transação sobreviveram à alteração de nome e preço no catálogo. Restaram uma Aurora e uma Bruma. A outra conta recebeu 404 ao consultar o pedido de Lia e pôde usar a mesma chave para um pedido próprio. |
| C02 · AC01 a AC04 | O cliente expirou com o ID ainda ausente da tentativa local e duas Aurora no carrinho. O refresh recuperou por POST o ID observado antes do timeout. A confirmação produziu o recibo de 0,510 ETH e esvaziou o carrinho. Havia um pedido. |
| C03 · AC01 e AC05 | A recusa persistiu após o refresh, sem recibo e com duas Aurora no carrinho. O reenvio da chave recuperou o pedido recusado. A ação explícita de nova compra permitiu gerar outra chave para o mesmo conteúdo. A tela de 390 px passou na verificação de largura. |

`npm run typecheck`, `npm run lint`, `npm run build` e `npm run test:e2e` terminaram com código 0. Uma verificação adicional serviu o build em localhost e confirmou no Chromium o fluxo automático de pendência até o recibo de 0,510 ETH e o carrinho vazio.
