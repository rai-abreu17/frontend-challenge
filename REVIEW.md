# Revisão da entrega

## Pedido à sessão de Plan

Usei o diagnóstico de compra duplicada do [Research](RESEARCH.md) e três termos do contexto Pagamento e confirmação do [glossário](GLOSSARIO.md). Pedi uma ADR, cinco critérios EARS com origem no enunciado e três cenários Gherkin sobre clique repetido, timeout e recusa. A sessão de Implement recebeu a ADR e a spec revisadas.

## O que voltou

A [ADR](docs/adr/0001-pedido-idempotente.md) propôs persistir uma chave e o conteúdo da tentativa antes do envio. A simulação recupera um pedido existente pela chave e registra a confirmação junto com a baixa do carrinho. A [spec](docs/pedido-idempotente-spec.md) trouxe os cinco padrões EARS e os três cenários com valores de exemplo.

## O que revisei

- Reformulei o requisito opcional para explicitar que o comportamento vale onde o cenário de timeout pós-criação estiver disponível. Os fluxos de pagamento ainda usam a mesma garantia de uma tentativa por pedido.
- Ajustei a representação dos valores para ETH decimal no contrato e wei inteiro na comparação interna, de acordo com o enunciado.
- No cenário de clique repetido, acrescentei uma repetição do POST pelo navegador com o mesmo corpo e a mesma chave. Assim, o teste consegue verificar a garantia da simulação mesmo quando o botão impede um segundo envio.
- Mantive os valores do diagnóstico como exemplo ilustrativo e organizei as seções segundo o modelo do curso. As frases R01 a R07 recebidas pelo Plan foram preservadas.

O cupom foi especificado em OpenSpec e TLC. O [registro de diferenças](DIFERENCAS.md) descreve a comparação. O Gherkin foi preparado com assistência nesta conversa.
