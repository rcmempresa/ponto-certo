import { supabase } from '@/integrations/supabase/client';
import type { LeavePeriod } from './pontoRules';

/** Approved vacation and sick-leave periods overlapping [from, to] (yyyy-MM-dd). */
export async function fetchApprovedLeave(userId: string, from: string, to: string): Promise<{ ferias: LeavePeriod[]; baixas: LeavePeriod[] }> {
  const [f, b] = await Promise.all([
    supabase.from('ferias').select('data_inicio, data_fim, tipo_inicio, tipo_fim').eq('user_id', userId).eq('status', 'aprovado').lte('data_inicio', to).gte('data_fim', from),
    supabase.from('baixas_medicas').select('data_inicio, data_fim').eq('user_id', userId).eq('status', 'aprovado').lte('data_inicio', to).gte('data_fim', from),
  ]);
  return { ferias: (f.data ?? []) as LeavePeriod[], baixas: b.data ?? [] };
}
