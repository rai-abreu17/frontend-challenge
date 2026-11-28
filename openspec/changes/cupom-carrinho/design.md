## Context

O enunciado atribui à cotação a validação do cupom e a composição dos valores em ETH. Consulte [§3 · Carrinho](../../../README.md#carrinho) e [§5 · Contratos REST](../../../README.md#5-contratos-rest).

## Goals / Non-Goals

A feature abrange a validação do código, a remoção e o reflexo no resumo do carrinho. Combinação de cupons e catálogo de campanhas ficam fora do recorte.

## Decisions

- A cotação de sucesso fornece os valores exibidos. Os montantes trafegam como strings decimais.
- Tratar código inválido e código expirado como motivos distintos. Nos cenários de rejeição, o exemplo começa sem cupom aplicado.
- Os valores de teste são ilustrativos. A definição do desconto de uma campanha fica a cargo da cotação.

## Risks / Trade-offs

A seleção de mensagens fica no carrinho. Os testes devem verificar a razão de rejeição e o total anterior, além dos resultados de sucesso.
