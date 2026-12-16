# Permitir picar o ponto em dias com meio dia de férias

## O que encontrei

- A Sabrina tem férias aprovadas para hoje, 16 de dezembro, apenas na parte da tarde (meio dia).
- O bloqueio que criámos para "dias com férias aprovadas" olha só para as datas e trata esse meio dia como um dia inteiro de férias. Por isso recusou a entrada das 08:31.
- O ecrã mostra só "Não foi possível registar o ponto", sem dizer o motivo.
- Neste momento nem o gerente consegue acrescentar a picagem dela para hoje, porque o bloqueio vale para todos.

## O que vai mudar

1. Um dia com apenas meio dia de férias aprovadas deixa de ficar bloqueado: o funcionário pica o ponto normalmente na metade em que trabalha, e o gerente também pode acrescentar ou corrigir horas nesse dia.
2. Dias inteiros de férias e baixas médicas aprovadas continuam bloqueados como hoje.
3. Quando uma picagem for recusada, a mensagem passa a dizer o motivo (por exemplo, "Não é possível registar ponto em dias com férias aprovadas").
4. No calendário do funcionário e na tabela de ponto do gerente, esses dias aparecem como "Meio dia de férias" e mantêm as opções de registar horas.
5. Depois da alteração, a Sabrina pode usar "Esqueci-me de picar" para registar a entrada de hoje com a hora certa.

## Detalhes técnicos

- Regra de meio dia (igual à usada no cálculo do saldo em `agent_decide_request`):
  - período de um só dia: é meio dia quando não é `manha` → `tarde`;
  - período de vários dias: o primeiro dia é meio dia se `tipo_inicio = 'tarde'`, o último se `tipo_fim = 'manha'`.
- Nova migração que substitui `enforce_employee_punch_rules()`: as três verificações de `ferias` passam a ignorar os dias que são meio dia segundo a regra acima; as de `baixas_medicas` não mudam.
- `src/lib/pontoRules.ts`: `LeavePeriod` ganha `tipo_inicio`/`tipo_fim` opcionais; `blockedDayReason` devolve `null` em meios dias; nova função `isHalfVacationDay`. Atualizar os testes em `src/test` com o caso da Sabrina (16/12 só tarde → não bloqueado; 17–18/12 → bloqueado).
- `src/lib/approvedLeave.ts`: incluir `tipo_inicio` e `tipo_fim` na leitura das férias.
- `ClockWidget.tsx`: mostrar `error.message` quando vier do bloqueio (código `22023`), mantendo a mensagem genérica nos outros casos.
- `AttendanceCalendar.tsx` e `AdminPonto.tsx`: etiqueta "Meio dia de férias" sem esconder as ações do dia; `ManualPunchDialog.tsx` usa a regra atualizada sem outras alterações.
- Atualizar a regra em AGENTS.md e a memória das regras de picagens.
- Verificação: testes das regras, teste na base de dados com um funcionário de teste (meio dia permite, dia inteiro recusa) e confirmação no ecrã.
