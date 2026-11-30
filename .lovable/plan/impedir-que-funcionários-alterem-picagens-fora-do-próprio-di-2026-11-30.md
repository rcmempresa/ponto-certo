# Impedir que funcionários alterem picagens fora do próprio dia

## Situação atual (verificado)
- Os funcionários não conseguem editar picagens existentes (só o administrador).
- Mas conseguem criar picagens manuais para qualquer dia, e o sistema confia no que a app envia: tecnicamente, alguém com conhecimentos podia criar uma picagem já "aprovada" ou com hora falsa.

## Regras novas (funcionários)
- **Hoje:** podem registar entrada/saída manual do próprio dia, que fica logo válida (sem aprovação).
- **Dias anteriores:** só como **pedido** — fica pendente até o gerente aprovar.
- **Dias futuros:** bloqueado.
- Picagem normal (botão Entrada/Saída): a hora é sempre a hora real do servidor, não pode ser alterada.
- Continuam sem poder editar ou apagar picagens já feitas.
- O gerente mantém controlo total.

## Na app
- No formulário de registo manual do funcionário: a data não permite dias futuros; ao escolher um dia anterior aparece o aviso "Será enviado como pedido para aprovação"; o botão muda para "Enviar pedido".

## Detalhes técnicos
- Gatilho BEFORE INSERT em `ponto` para não-admins com sessão: data em Atlantic/Madeira; futuro → erro; `manual=false` → `timestamp := now()`, `status := 'aprovado'`; manual hoje → `aprovado`; manual passado → `pendente`. Força `user_id = auth.uid()`.
- Gatilho BEFORE UPDATE/DELETE reforça que só admins alteram (além da RLS).
- Contexto de serviço (agente) mantém o comportamento atual.
- Atualizar `ManualPunchDialog.tsx` (limite de data, aviso, texto do botão) e a mensagem de sucesso.
- Teste das regras de data num módulo partilhado (`src/lib/pontoRules.ts`) com Vitest.
