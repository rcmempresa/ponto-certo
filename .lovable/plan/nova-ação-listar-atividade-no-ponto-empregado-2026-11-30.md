# Nova ação `listar_atividade` no ponto-empregado

O assistente digital passa a poder consultar o histórico da página **Atividade** (o que o gerente e os funcionários fizeram).

## O que muda
- Nova ação `listar_atividade` com filtros opcionais: `limit` (1–200, padrão 50), `actor_nome` (pesquisa parcial), `acao`, `entidade`, `actor_tipo` (gerente|funcionario), `date_from`, `date_to`.
- Devolve `{ data: [ { id, actor_nome, actor_tipo, acao, entidade, descricao, created_at } ], count }`, do mais recente para o mais antigo.
- Continua protegida pela chave do agente, como as restantes ações. A verificação de que quem pergunta é o gerente fica do lado do agente, como em `baixas_pendentes`.

## Detalhes técnicos
- `schema.ts`: adicionar entrada ao `discriminatedUnion` com Zod (em vez das verificações manuais do ficheiro enviado, para manter o padrão e rejeitar dados inválidos com 400). `date_from`/`date_to` usam o validador `date` existente; erro se `date_from > date_to`. `actor_nome` máx. 100 caracteres, `acao`/`entidade` máx. 50. `params` opcional.
- `index.ts`: novo `case 'listar_atividade'` com a consulta indicada; `%`/`_` removidos da pesquisa por nome; `date_to` inclusivo até `T23:59:59.999Z`. `actor_tipo` adicionado como filtro extra (existe na tabela).
- Atualizar testes existentes da função com casos de validação (limite, datas invertidas) e um teste de integração com a chave do agente; publicar a função.
