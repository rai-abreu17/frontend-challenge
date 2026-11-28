## Purpose

Permitir que o colecionador aplique ou remova um cupom no carrinho e confira o efeito nos valores da cotação.

## ADDED Requirements

### Requirement: Aplicar cupom válido (CUP-01)
O carrinho SHALL mostrar o desconto e o total conforme a cotação que aceitou o cupom. Origem: [§3 · Carrinho](../../../../../README.md#carrinho) e [§5 · Cotação](../../../../../README.md#5-contratos-rest).

#### Scenario: Primeira etapa da aplicação e remoção
- **GIVEN** um carrinho com subtotal de 0,500 ETH e taxa de rede de 0,010 ETH e o cupom ARTE10 com desconto de 0,050 ETH
- **WHEN** o colecionador aplica ARTE10
- **THEN** o resumo mostra 0,050 ETH de desconto e total de 0,460 ETH

### Requirement: Remover cupom aplicado (CUP-02)
O carrinho SHALL usar a cotação sem cupom após a remoção do código aplicado. Origem: [§3 · Carrinho](../../../../../README.md#carrinho).

#### Scenario: Segunda etapa da aplicação e remoção
- **GIVEN** a cotação anterior de 0,460 ETH com ARTE10 aplicado
- **WHEN** o colecionador remove ARTE10
- **THEN** o resumo mostra 0,000 ETH de desconto e total de 0,510 ETH

### Requirement: Tratar cupom inválido (CUP-03)
O carrinho SHALL informar que o cupom é inválido e manter o total vigente quando a cotação rejeitar o código como inválido. Origem: [§3 · Carrinho](../../../../../README.md#carrinho) e [§6](../../../../../README.md#simulating-network-conditions-and-failures).

#### Scenario: Tentativa com código inválido
- **GIVEN** um carrinho sem cupom com total de 0,510 ETH
- **WHEN** o colecionador tenta aplicar INEXISTENTE e a cotação o rejeita como inválido
- **THEN** o carrinho informa que o cupom é inválido e mantém o total de 0,510 ETH

### Requirement: Tratar cupom expirado (CUP-04)
O carrinho SHALL informar que o cupom expirou e manter o total vigente quando a cotação rejeitar o código por expiração. Origem: [§3 · Carrinho](../../../../../README.md#carrinho) e [§6](../../../../../README.md#simulating-network-conditions-and-failures).

#### Scenario: Tentativa com código expirado
- **GIVEN** um carrinho sem cupom com total de 0,510 ETH
- **WHEN** o colecionador tenta aplicar ARTEANTIGA e a cotação o rejeita por expiração
- **THEN** o carrinho informa que o cupom expirou e mantém o total de 0,510 ETH

Os três cenários integrados estão em [cupom-carrinho.feature](../../../../../docs/cupom-carrinho.feature).
