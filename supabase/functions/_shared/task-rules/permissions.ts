export const MANAGER_EMAIL = 'geral@nrtechsolucion.pt';
/** Qualquer admin pode gerir tarefas (Nuno, Sabrina, ou quem tiver área delegada). */
export function isTaskManager(email: string | undefined, admin: boolean, tasksArea = false): boolean {
  return tasksArea || admin;
}
export function canCompleteTask(userId: string, manager: boolean, assignee: string | null): boolean {
  return manager || assignee === userId;
}
/** Tarefas concluídas não podem ser editadas. */
export function canEditTask(task: { concluida_em: string | null }): boolean {
  return task.concluida_em === null;
}
