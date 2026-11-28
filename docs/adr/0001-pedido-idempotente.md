# ADR 0001 — Uma chave por tentativa de compra

## Status

Adotada para a simulação da semana 6. Contexto de Pagamento e confirmação, em `src/checkout/`. Os critérios e os exemplos estão na [especificação](../pedido-idempotente-spec.md).

## Contexto

Um colecionador autenticado confirma uma compra. Se a resposta se perder, o pedido pode já existir quando ele recarregar a página. O negócio exige um pedido por tentativa, conflito ao reutilizar a chave com conteúdo diferente, recibo com os valores da compra e remoção das quantidades compradas somente na confirmação. Uma compra adicional pode custar o valor integral dos itens e da taxa. O Research não informa frequência nem perda média. [Pagamento e confirmação](../../README.md#pagamento-e-confirmação) · [Contratos REST](../../README.md#5-contratos-rest)

## Alternativas consideradas

| Opção | O que acontece após a perda da resposta |
| --- | --- |
| Bloquear o botão durante o envio | Reduz cliques locais. Após um refresh, a tela perde o vínculo com o primeiro envio. |
| Usar o conteúdo do carrinho como chave | Recupera um envio idêntico, mas também reúne duas compras intencionais de conteúdo igual. |
| Gerar uma chave por tentativa e registrá-la nas duas pontas | Distingue compras intencionais e permite à simulação reconhecer um reenvio mesmo que a tela nunca tenha recebido o ID. |

## Decisão

1. **Antes do POST**, o checkout obtém ou cria, em uma transação IndexedDB, a tentativa ativa do usuário autenticado. Grava uma chave aleatória e uma cópia imutável do corpo revisado. Dois cliques concorrentes obtêm o mesmo registro. Se a gravação falhar, o envio aguarda. Refresh, reconexão e repetição usam esse registro. Apenas a ação explícita de iniciar outra compra, após um resultado terminal, abre uma nova tentativa.
2. **Ao receber o POST**, o MSW identifica o usuário pela sessão e consulta o par único `(usuário, chave)` em seu repositório persistente em IndexedDB. A consulta e a criação do pedido pendente com seus itens e valores ocorrem na mesma transação de escrita. Para um par existente, conteúdo equivalente recupera o pedido e conteúdo divergente retorna HTTP 409. O timeout opcional acontece depois do commit. Os registros da simulação são a fonte de verdade para pedido, recibo e carrinho.
3. **Ao confirmar**, a simulação grava em uma única transação a passagem de pendente para confirmado, a identificação da transação e a baixa das quantidades compradas no carrinho do titular. Só o primeiro processamento dessa transição faz a baixa. A recusa encerra o pedido e preserva o carrinho. A tela consulta o resultado por REST e apresenta o recibo a partir dos itens e valores gravados no pedido.

## Consequências

O checkout consegue retomar a compra pela chave, inclusive antes de conhecer o ID. A atomicidade exige que o estado do pedido e do carrinho participe da mesma transação da simulação. O cache da interface pode ser reconstruído por leitura. A persistência cobre refresh e reconexão no mesmo navegador e perfil. Limpar os dados locais apaga a simulação.
