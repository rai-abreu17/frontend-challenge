# language: pt
# Origem: README.md, §3 (Carrinho), §5 (Cotação) e §6 (cupom inválido ou expirado).
# Códigos e valores são dados de exemplo.
Funcionalidade: Cupom no carrinho

  @CUP-01 @CUP-02
  Cenário: Aplicar e remover cupom válido
    Dado um carrinho sem cupom, com subtotal de 0,500 ETH e taxa de rede de 0,010 ETH
    E o código ARTE10 concede desconto de 0,050 ETH nesse carrinho
    Quando o colecionador aplica o código ARTE10
    Então o resumo exibe desconto de 0,050 ETH e total de 0,460 ETH
    Quando o colecionador remove o cupom
    Então o resumo exibe desconto de 0,000 ETH e total de 0,510 ETH

  @CUP-03
  Cenário: Rejeitar cupom inválido
    Dado um carrinho sem cupom com total de 0,510 ETH
    E o código INEXISTENTE é inválido
    Quando o colecionador aplica o código INEXISTENTE
    Então o carrinho informa que o cupom é inválido
    E o total continua 0,510 ETH

  @CUP-04
  Cenário: Rejeitar cupom expirado
    Dado um carrinho sem cupom com total de 0,510 ETH
    E a validade do código ARTEANTIGA terminou
    Quando o colecionador aplica o código ARTEANTIGA
    Então o carrinho informa que o cupom está expirado
    E o total continua 0,510 ETH
