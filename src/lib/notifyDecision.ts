import { supabase } from '@/integrations/supabase/client';

export type DecisionTipo = 'ferias' | 'falta' | 'baixa' | 'horas_extra' | 'folga' | 'ponto';

/** Fire-and-forget: emails the employee about the manager's decision; failures never block the screen. */
export function notifyDecision(tipo: DecisionTipo, id: string) {
  supabase.functions.invoke('notify-request-decision', { body: { tipo, id } }).catch(() => {});
}
