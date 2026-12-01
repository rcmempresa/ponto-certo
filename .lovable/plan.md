# Acesso de gestão da Sabrina a áreas escolhidas

A Sabrina (sfpagung@gmail.com) passa a ver e gerir estas áreas como o Nuno: **Painel RH, Folgas e Feriados, Férias, Relatórios, Documentos, Tarefas, Avisos e Atividade**.

Continua a não ter acesso a **Equipa, Ponto, Horas Extra e Aprovações**, e continua a picar o ponto e a fazer os seus pedidos como funcionária.

## O que muda para ela

- O menu de gestão aparece com as 8 áreas acima e mais nenhuma.
- Nessas áreas pode aprovar ou rejeitar, editar, apagar, exportar, criar tarefas e gerir documentos e avisos.
- As ações dela aparecem na Atividade com o nome dela, marcadas como **Gerente**.
- Abrir um endereço de outra área (por exemplo Equipa) leva-a de volta ao início.
- Não pode aprovar os próprios pedidos de férias ou de folgas.

## Detalhes técnicos

1. Migração com a nova tabela `user_area_permissions (user_id, area)`, com GRANT e RLS (só o admin gere, cada pessoa lê as suas), e com a função `has_area(_user_id, _area)` SECURITY DEFINER. Áreas: painel, folgas, ferias, relatorios, documentos, tarefas, avisos, atividade. Inserir as 8 áreas da Sabrina.
2. Acrescentar `OR has_area(auth.uid(), '<area>')` às políticas atuais:
   - **Férias**: `ferias` (ler, atualizar, apagar), mais atualizar `saldo_ferias` em `profiles`.
   - **Folgas**: `folgas_trabalhadas`.
   - **Painel e Relatórios**: leitura de `profiles`, `ponto`, `faltas`, `baixas_medicas`, `horas_extra` e `folgas_trabalhadas`.
   - **Documentos e Avisos**: `documentos`, `documento_categorias`, `documento_subcategorias`, `documento_permissoes`, armazenamento `company_docs` e a função de renomear categorias.
   - **Atividade**: leitura de `admin_activity_logs`.
   - **Tarefas**: a política e a função `manage-task` passam a aceitar quem tem a área "tarefas", além do Nuno.

   As regras que impedem os funcionários de alterar picagens não mudam.
3. Bloquear decisões sobre os próprios pedidos: uma condição `user_id <> auth.uid()` nas políticas de atualização para quem não é admin.
4. Atividade: `track_admin_activity` e `registar_atividade_admin` tratam como **Gerente** quem tem uma área delegada.
5. Interface:
   - o `AuthContext` carrega `areas`;
   - o `AppSidebar` filtra os itens de gestão;
   - o `ProtectedRoute` ganha `requireArea`;
   - as rotas de `App.tsx` usam a área certa.
6. Testes:
   - teste Vitest para a regra de acesso a áreas;
   - Playwright com uma conta de teste com áreas delegadas;
   - teste SQL das permissões.

   Atualizar AGENTS.md e a memória.

## Optional ideas

- Ecrã em Equipa para o Nuno dar ou retirar estas áreas a qualquer pessoa sem me pedir.
