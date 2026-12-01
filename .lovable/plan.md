# Bloquear picagens em dias de férias ou baixa médica aprovadas

Só os pedidos **aprovados** bloqueiam o dia. Pedidos pendentes ou rejeitados não mudam nada.

## O que muda para as pessoas

- **Funcionário (calendário)**: os dias com férias ou baixa aprovadas aparecem como "Férias" ou "Baixa médica" e não como dia em falta. A opção de registar horas ou justificar falta deixa de aparecer nesses dias.
- **Funcionário ("Esqueci-me de picar")**: se escolher um desses dias, aparece o aviso "Não é possível registar ponto em dias com férias/baixa aprovadas" e o botão fica desativado.
- **Gerente (Ponto)**: na tabela do mês, esses dias mostram uma etiqueta "Férias" (azul) ou "Baixa" (âmbar) no lugar do traço e do botão "+". O registo manual de horas também fica bloqueado nesses dias.
- **Proteção no servidor**: mesmo que alguém contorne o ecrã, nenhuma picagem é gravada num dia com férias ou baixa aprovadas, seja o funcionário, o gerente ou o assistente digital.

## Detalhes técnicos

1. Migração: estender `enforce_employee_punch_rules()` (BEFORE INSERT em `ponto`, também para admins e service role) para rejeitar quando a data do `timestamp` em Atlantic/Madeira estiver entre `data_inicio` e `data_fim` de uma linha `ferias` ou `baixas_medicas` com `status = 'aprovado'` do mesmo `user_id`. Mensagem de erro clara em português.
2. `src/lib/pontoRules.ts`: função `blockedDayReason(date, ferias, baixas)` que devolve `'ferias' | 'baixa' | null`, com testes Vitest.
3. Hook partilhado para carregar os períodos aprovados de férias e baixas de um utilizador num intervalo de datas.
4. `AttendanceCalendar`, `ManualPunchDialog` e `AdminPonto` usam o hook e a função para mostrar a etiqueta e desativar ações.
5. Verificar com Playwright (funcionário e gerente) e com um teste SQL de inserção bloqueada; atualizar AGENTS.md e a memória das regras de picagem.
