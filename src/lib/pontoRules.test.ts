import { describe, expect, it } from 'vitest';
import { manualPunchOutcome } from './pontoRules';

describe('manualPunchOutcome', () => {
  it('employee same day is direct', () => expect(manualPunchOutcome('2026-11-30', '2026-11-30', false)).toBe('direto'));
  it('employee past day becomes a request', () => expect(manualPunchOutcome('2026-11-29', '2026-11-30', false)).toBe('pedido'));
  it('employee future day is blocked', () => expect(manualPunchOutcome('2026-12-01', '2026-11-30', false)).toBe('bloqueado'));
  it('admin any day is direct', () => expect(manualPunchOutcome('2026-11-01', '2026-11-30', true)).toBe('direto'));
});

import { blockedDayReason } from './pontoRules';
describe('blockedDayReason', () => {
  const ferias = [{ data_inicio: '2026-11-10', data_fim: '2026-11-14' }];
  const baixas = [{ data_inicio: '2026-11-20', data_fim: '2026-11-20' }];
  it('first and last vacation day are blocked', () => {
    expect(blockedDayReason('2026-11-10', ferias, baixas)).toBe('ferias');
    expect(blockedDayReason('2026-11-14', ferias, baixas)).toBe('ferias');
  });
  it('sick-leave day is blocked', () => expect(blockedDayReason('2026-11-20', ferias, baixas)).toBe('baixa'));
  it('day outside periods is free', () => expect(blockedDayReason('2026-11-15', ferias, baixas)).toBeNull());
});
