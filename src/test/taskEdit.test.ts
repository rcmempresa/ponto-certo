import { describe, it, expect } from 'vitest';
import { keptProcessed, canEditTask } from '../../supabase/functions/_shared/task-rules/index';
describe('edição de tarefas', () => {
  it('não permite editar tarefas concluídas', () => { expect(canEditTask(true, '2026-12-01T10:00:00Z')).toBe(false); });
  it('gestor edita tarefas pendentes; funcionário não', () => { expect(canEditTask(true, null)).toBe(true); expect(canEditTask(false, null)).toBe(false); });
  it('lembretes já enviados não se repetem e os removidos saem', () => { expect(keptProcessed([2, 7], [7, 15])).toEqual([7]); });
});
