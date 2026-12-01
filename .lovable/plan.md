# Email ao funcionário quando um pedido é aprovado ou rejeitado

## Situação atual

- Hoje os funcionários **não recebem email** quando o gerente decide um pedido. Só recebem o aviso dentro da app (sino de notificações).
- Os emails que existem vão apenas para o gerente (novo pedido), para tarefas e para documentos a expirar.
- O domínio de envio de emails continua com problema de configuração: **nenhum email sai** (nem os que já existem) até isso ser corrigido em Mais → Emails.

## O que muda

Quando o gerente (no painel ou pelo assistente digital) aprova ou rejeita um pedido, o funcionário recebe um email com:

- tipo de pedido (férias, falta, baixa médica, horas extra, folga trabalhada ou registo de ponto);
- datas ou dia, e horas quando se aplica;
- resultado: **Aprovado** ou **Rejeitado**, e o motivo se o gerente o escreveu;
- botão para abrir o PicaPonto.

Cada decisão envia um só email, mesmo que o botão seja carregado duas vezes.

## Detalhes técnicos

1. Novo modelo de email `request-decision.tsx` no registo de modelos, no mesmo estilo de `request-submitted`.
2. Nova função `notify-request-decision` (com JWT): recebe `{ tipo, id }`, confirma que quem chama é admin (ou contexto de serviço), lê o pedido e o email do funcionário em `profiles`, só envia se o estado for `aprovado`/`rejeitado`, com chave de idempotência `decision-<tipo>-<id>-<status>`.
3. Chamar a função depois de cada decisão em AdminFerias, faltas, baixas, AdminHorasExtra, AdminFolgasTrabalhadas e AdminPonto (aprovações de ponto), sem bloquear o ecrã se o envio falhar.
4. Em `ponto-empregado`, depois de `agent_decide_request` e `aprovar_baixa` com sucesso, chamar o mesmo envio partilhado.
5. Publicar as funções e testar uma aprovação real; registar a regra em AGENTS.md.

## Depende de

A correção dos registos DNS do domínio de envio. Até lá, tudo fica pronto mas os emails não chegam.
