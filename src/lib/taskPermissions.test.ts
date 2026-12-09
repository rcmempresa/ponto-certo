import { it, expect } from 'vitest';
import { isTaskManager, canCompleteTask, canEditTask } from '../../supabase/functions/_shared/task-rules/permissions';
import { keptProcessed } from '../../supabase/functions/_shared/task-rules/index';
it('any admin can manage tasks',()=>{expect(isTaskManager('geral@nrtechsolucion.pt',true)).toBe(true);expect(isTaskManager('sabrina@nrtechsolucion.pt',true)).toBe(true);expect(isTaskManager('other@example.com',false)).toBe(false);});
it('area delegation grants task management',()=>{expect(isTaskManager('any@example.com',false,true)).toBe(true);});
it('assigned employee can complete but another employee cannot',()=>{expect(canCompleteTask('worker',false,'worker')).toBe(true);expect(canCompleteTask('other',false,'worker')).toBe(false);});
it('manager can complete assigned tasks',()=>expect(canCompleteTask('manager',true,'worker')).toBe(true));
it('completed tasks cannot be edited',()=>{expect(canEditTask({concluida_em:null})).toBe(true);expect(canEditTask({concluida_em:'2026-12-01T10:00:00Z'})).toBe(false);});
it('keptProcessed keeps only remaining days',()=>{expect(keptProcessed([2,7],[7,15,30])).toEqual([7]);expect(keptProcessed([2,7],[2,7,15,30])).toEqual([2,7]);expect(keptProcessed([],[2,7])).toEqual([]);});
