# Tarefas: Nuno como responsável e edição de tarefas

## Causa confirmada
A lista de responsáveis exclui de propósito a conta geral@nrtechsolucion.pt, que é a do Nuno Robinson. Por isso ele não aparece.

## O que muda
1. **Nuno na lista de responsáveis**: deixa de ser excluído. Aparece como "Nuno Robinson (eu)" quando é ele a criar. A Sabrina também o pode escolher.
2. **Editar tarefas**: novo botão "Editar" em cada tarefa, só para quem gere tarefas (Nuno e Sabrina). Abre o mesmo formulário já preenchido: título, descrição, data de início, responsável e lembretes.
3. **Regras ao editar**
   - Tarefas concluídas não se editam (ficam como registo).
   - Se a data de início ou os lembretes mudarem, os lembretes ainda não enviados são recalculados; os já enviados não se repetem.
   - Se o responsável mudar, o novo responsável passa a ver a tarefa e a receber os avisos; o anterior deixa de a ver.
   - A edição fica registada na Atividade.
4. **Assistente digital**: nova ação `editar_tarefa` com as mesmas permissões (opcional; confirmar se querem).

## Detalhes técnicos
- `AdminTarefas.tsx`: remover `.neq('email', ...)`; diálogo partilhado criar/editar; botão Editar isolado por tarefa.
- `manage-task`: nova ação `update` (Zod parcial + id), exige gestor, rejeita tarefas concluídas, valida responsável em `profiles`, filtra `lembretes_processados` aos dias que ainda existem, regista via `registar_atividade_admin`.
- Teste Vitest para a regra "concluída não editável" e recálculo de lembretes.
- Atualizar regra de tarefas no AGENTS.md (CRUD completo).
