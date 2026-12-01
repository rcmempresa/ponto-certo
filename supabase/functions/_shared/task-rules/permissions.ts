export const MANAGER_EMAIL = 'geral@nrtechsolucion.pt';
/** Nuno (admin with the manager email) or anyone delegated the 'tarefas' area. */
export function isTaskManager(email: string | undefined, admin: boolean, tasksArea = false): boolean {
 return tasksArea || (admin && email?.toLowerCase() === MANAGER_EMAIL);
}
export function canCompleteTask(userId: string, manager: boolean, assignee: string | null): boolean {
 return manager || assignee === userId;
}
