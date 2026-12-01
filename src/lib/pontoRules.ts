export type ManualPunchOutcome = 'direto' | 'pedido' | 'bloqueado';

/** Dates are yyyy-MM-dd strings in the company's local day (Atlantic/Madeira). */
export function manualPunchOutcome(date: string, today: string, isAdmin: boolean): ManualPunchOutcome {
  if (isAdmin) return 'direto';
  if (date > today) return 'bloqueado';
  return date === today ? 'direto' : 'pedido';
}

export type LeavePeriod = { data_inicio: string; data_fim: string };
export type BlockedDayReason = 'ferias' | 'baixa' | null;

/** A day is locked for punches when it falls inside an approved vacation or sick-leave period (inclusive). */
export function blockedDayReason(date: string, ferias: LeavePeriod[], baixas: LeavePeriod[]): BlockedDayReason {
  const inside = (p: LeavePeriod) => date >= p.data_inicio && date <= p.data_fim;
  if (ferias.some(inside)) return 'ferias';
  if (baixas.some(inside)) return 'baixa';
  return null;
}

export const blockedDayMessage: Record<'ferias' | 'baixa', string> = {
  ferias: 'Não é possível registar ponto em dias com férias aprovadas.',
  baixa: 'Não é possível registar ponto em dias com baixa médica aprovada.',
};
