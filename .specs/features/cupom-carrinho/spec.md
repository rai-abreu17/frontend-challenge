# Cupom no carrinho

## Problem Statement

O colecionador precisa entender quanto pagará após informar ou remover um cupom. Códigos inválidos ou expirados precisam de respostas que ajudem a corrigir a tentativa. Origem em [§3 · Carrinho](../../../README.md#carrinho) e [§6](../../../README.md#simulating-network-conditions-and-failures).

## Goals

- [ ] Exibir os valores da cotação vigente ao aplicar ou remover um cupom.
- [ ] Mostrar motivos distintos para a rejeição de um cupom inválido ou expirado.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Cupons combináveis | O enunciado descreve a aplicação e remoção de um cupom. |
| Revisão do pagamento | O cupom está sendo especificado no contexto Carrinho. |

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Valores e códigos de referência | ARTE10 concede 0,050 ETH na cotação de exemplo. INEXISTENTE e ARTEANTIGA são rejeitados. | O enunciado define os comportamentos e deixa os dados fictícios a cargo do cenário. | n |
| Estado inicial das tentativas rejeitadas | O carrinho começa sem cupom aplicado. | Assim é possível observar que o código recusado preserva o total já exibido. | n |

**Open questions:** none — defaults recorded above.

## User Stories

### P1: Entender o efeito do cupom

**User Story**: Como colecionador, quero aplicar ou remover um código e conferir o valor a pagar.
**Acceptance Criteria**:
1. WHEN a cotação aceitar o código, THEN o carrinho SHALL mostrar o desconto e o total da cotação (CUP-01).
2. WHEN o colecionador remover o cupom ativo, THEN o carrinho SHALL mostrar o desconto zerado e o total da cotação sem cupom (CUP-02).
3. IF a cotação rejeitar o código como inválido, THEN o carrinho SHALL informar que o código é inválido e manter o total vigente (CUP-03).
4. IF a cotação rejeitar o código por expiração, THEN o carrinho SHALL informar que o cupom expirou e manter o total vigente (CUP-04).

**Independent Test**: executar os três cenários concretos em [cupom-carrinho.feature](../../../docs/cupom-carrinho.feature).

## Edge Cases

- IF o carrinho estiver sem cupom e o código for inválido, THEN o carrinho SHALL manter o total de 0,510 ETH da fixture (CUP-03).
- IF o carrinho estiver sem cupom e o código estiver expirado, THEN o carrinho SHALL manter o total de 0,510 ETH da fixture (CUP-04).

## Requirement Traceability

| Requirement ID | Story | Fase | Status | Origem |
| --- | --- | --- | --- | --- |
| CUP-01 | P1 | Especificação | Pending | [§3](../../../README.md#carrinho) e [§5](../../../README.md#5-contratos-rest) |
| CUP-02 | P1 | Especificação | Pending | [§3](../../../README.md#carrinho) |
| CUP-03 | P1 | Especificação | Pending | [§3](../../../README.md#carrinho) e [§6](../../../README.md#simulating-network-conditions-and-failures) |
| CUP-04 | P1 | Especificação | Pending | [§3](../../../README.md#carrinho) e [§6](../../../README.md#simulating-network-conditions-and-failures) |

## Sources

- [Glossário · Carrinho](../../../GLOSSARIO.md#carrinho--srccarrinho)
- [README · Carrinho](../../../README.md#carrinho)
- [BDD · Cupom no carrinho](../../../docs/cupom-carrinho.feature)

## Success Criteria

- [ ] O fluxo de aplicação e remoção exibe 0,460 ETH e 0,510 ETH, respectivamente.
- [ ] As duas rejeições exibem o motivo correto e conservam o total de 0,510 ETH.
