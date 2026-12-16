import { describe, it, expect } from 'vitest';
import { keptProcessed } from '../../supabase/functions/_shared/task-rules/index';
import { canEditTask, isTaskManager } from '../../supabase/functions/_shared/task-rules/permissions';
describe('edição de tarefas', () => {
  it('não permite editar tarefas concluídas', () => { expect(canEditTask({concluida_em:'2026-12-01T10:00:00Z'})).toBe(false); });
  it('permite editar tarefas pendentes', () => { expect(canEditTask({concluida_em:null})).toBe(true); });
  it('gestor e acesso delegado gerem; funcionário não', () => { expect(isTaskManager(undefined, true)).toBe(true); expect(isTaskManager(undefined, false, true)).toBe(true); expect(isTaskManager(undefined, false)).toBe(false); });
  it('lembretes já enviados não se repetem e os removidos saem', () => { expect(keptProcessed([2, 7], [7, 15])).toEqual([7]); });
});
