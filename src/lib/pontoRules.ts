export type ManualPunchOutcome = 'direto' | 'pedido' | 'bloqueado';

/** Dates are yyyy-MM-dd strings in the company's local day (Atlantic/Madeira). */
export function manualPunchOutcome(date: string, today: string, isAdmin: boolean): ManualPunchOutcome {
  if (isAdmin) return 'direto';
  if (date > today) return 'bloqueado';
  return date === today ? 'direto' : 'pedido';
}
