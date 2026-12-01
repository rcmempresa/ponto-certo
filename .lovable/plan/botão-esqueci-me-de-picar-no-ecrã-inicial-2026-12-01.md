# Botão "Esqueci-me de picar" no ecrã inicial

## O que muda para o funcionário
- No ecrã inicial, por baixo do relógio de picagem, aparece um botão claro **"Esqueci-me de picar"**.
- Ao carregar, abre o formulário de horas que já existe (data, hora de entrada, hora de saída, observações), com a data de ontem pré-escolhida.
- As regras ficam iguais: dias anteriores seguem como pedido para o gerente aprovar; o próprio dia fica registado logo; dias futuros estão bloqueados.
- Depois de enviar, aparece uma mensagem a confirmar que o pedido ficou à espera de aprovação.

## O que muda para o gerente
- Nada: os pedidos continuam a aparecer nos pedidos de ponto pendentes para aprovar ou rejeitar.

## Detalhes técnicos
- `src/components/ponto/ClockWidget.tsx`: adicionar botão (só para não-admins, ícone History) que abre `ManualPunchDialog` com `userId` do utilizador atual e `selectedDate` = ontem; `onSuccess` recarrega as picagens do dia.
- Sem alterações à base de dados nem às regras em `pontoRules.ts` / trigger.
