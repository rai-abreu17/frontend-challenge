# Desafio Frontend

Use o README.md como fonte das regras. A especificação TLC da semana 5 descreve a aplicação e remoção de cupom no contexto Carrinho.

# Glossário do marketplace de NFTs

## Carrinho — `src/carrinho/`

| Termo | Significado no contexto | Origem no enunciado |
| --- | --- | --- |
| Item | Intenção de adquirir uma quantidade de uma edição de um NFT. Pode ser alterado ou removido antes da compra. | [§3 · Carrinho](README.md#carrinho) · «Adicionar, alterar e remover itens, respeitando a disponibilidade por NFT e edição.» |
| Cupom | Código que altera o desconto da cotação quando aceito. Pode ser aplicado ou removido e pode estar inválido ou expirado. | [§3 · Carrinho](README.md#carrinho) · «Aplicar e remover cupom, com tratamento de código inválido ou expirado.» |
| Cotação | Resumo vigente dos valores do carrinho, incluindo subtotal, desconto, taxa de rede e total, usado como referência para a compra. | [§3 · Carrinho](README.md#carrinho) · «A cotação da API é a referência para finalizar o pedido.» |

## Pagamento e confirmação — `src/checkout/`

| Termo | Significado no contexto | Origem no enunciado |
| --- | --- | --- |
| Item | Linha da compra registrada no pedido, com a quantidade e os valores da ocasião da compra. | [§3 · Pagamento e confirmação](README.md#pagamento-e-confirmação) · «O recibo deve reproduzir o snapshot do pedido.» |
| Pedido | Registro de uma tentativa de compra que pode estar pendente, confirmada ou recusada. Reenviar a mesma tentativa deve recuperar o mesmo pedido. | [§3 · Pagamento e confirmação](README.md#pagamento-e-confirmação) · «Representar pedido pendente, confirmado e recusado, com recuperação após refresh ou reconexão.» [§5 · Contratos REST](README.md#5-contratos-rest) · «a mesma tentativa deve recuperar o mesmo pedido». |
| Recibo | Comprovante da compra confirmada com identificação da transação, itens, taxas e total da ocasião da compra. | [§3 · Telas e fluxos](README.md#3-telas-e-fluxos) · «Resultado, identificação da transação, itens, taxas e total». [§3 · Pagamento e confirmação](README.md#pagamento-e-confirmação) · «Alterações posteriores no catálogo não podem modificar seus valores.» |

## Palavra que muda de sentido

**Item.** No carrinho, o item é editável e representa o que o colecionador pretende comprar. No pedido confirmado, é uma linha histórica do que ele efetivamente comprou. A quantidade retirada do carrinho decorre da linha comprada, conforme [§3 · Pagamento e confirmação](README.md#pagamento-e-confirmação).

## Núcleo do marketplace

O colecionador pode revisar a compra pela cotação, retomá-la sem duplicar o pedido e consultar um recibo que preserva os valores da compra. [§3 · Carrinho](README.md#carrinho) · [§3 · Pagamento e confirmação](README.md#pagamento-e-confirmação)
