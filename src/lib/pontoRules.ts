export type ManualPunchOutcome = 'direto' | 'pedido' | 'bloqueado';

/** Dates are yyyy-MM-dd strings in the company's local day (Atlantic/Madeira). */
export function manualPunchOutcome(date: string, today: string, isAdmin: boolean): ManualPunchOutcome {
  if (isAdmin) return 'direto';
  if (date > today) return 'bloqueado';
  return date === today ? 'direto' : 'pedido';
}

export type LeavePeriod = {
  data_inicio: string;
  data_fim: string;
  tipo_inicio?: 'manha' | 'tarde';
  tipo_fim?: 'manha' | 'tarde';
};
export type BlockedDayReason = 'ferias' | 'baixa' | null;

/**
 * Returns true when the given date falls in a ferias period that is only a half-vacation day.
 *
 * Rules (mirror da função SQL enforce_employee_punch_rules):
 * - Período de um só dia (data_inicio = data_fim): meio dia se tipo_inicio='tarde' OU tipo_fim='manha'.
 * - Período multi-dia, primeiro dia: meio dia se tipo_inicio='tarde'.
 * - Período multi-dia, último dia: meio dia se tipo_fim='manha'.
 * - Dias intermédios: sempre dia inteiro.
 */
export function isHalfVacationDay(date: string, period: LeavePeriod): boolean {
  const { data_inicio, data_fim, tipo_inicio = 'manha', tipo_fim = 'tarde' } = period;
  if (date === data_inicio && date === data_fim) {
    return tipo_inicio === 'tarde' || tipo_fim === 'manha';
  }
  if (date === data_inicio) return tipo_inicio === 'tarde';
  if (date === data_fim) return tipo_fim === 'manha';
  return false;
}

/** Returns true when date falls inside a ferias period that is a half-vacation day for that date. */
export function isHalfVacationDate(date: string, ferias: LeavePeriod[]): boolean {
  const period = ferias.find((p) => date >= p.data_inicio && date <= p.data_fim);
  return !!period && isHalfVacationDay(date, period);
}

/** A day is locked for punches when it falls inside a full vacation or sick-leave period (inclusive).
 *  Half-vacation days within ferias are NOT blocked (return null). */
export function blockedDayReason(date: string, ferias: LeavePeriod[], baixas: LeavePeriod[]): BlockedDayReason {
  const inside = (p: LeavePeriod) => date >= p.data_inicio && date <= p.data_fim;
  const feriasPeriod = ferias.find(inside);
  if (feriasPeriod && !isHalfVacationDay(date, feriasPeriod)) return 'ferias';
  if (baixas.some(inside)) return 'baixa';
  return null;
}

export const blockedDayMessage: Record<'ferias' | 'baixa', string> = {
  ferias: 'Não é possível registar ponto em dias com férias aprovadas.',
  baixa: 'Não é possível registar ponto em dias com baixa médica aprovada.',
};
