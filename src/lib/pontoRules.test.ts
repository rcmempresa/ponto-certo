import { describe, expect, it } from 'vitest';
import { manualPunchOutcome, blockedDayReason, isHalfVacationDay, isHalfVacationDate } from './pontoRules';

describe('manualPunchOutcome', () => {
  it('employee same day is direct', () => expect(manualPunchOutcome('2026-11-30', '2026-11-30', false)).toBe('direto'));
  it('employee past day becomes a request', () => expect(manualPunchOutcome('2026-11-29', '2026-11-30', false)).toBe('pedido'));
  it('employee future day is blocked', () => expect(manualPunchOutcome('2026-12-01', '2026-11-30', false)).toBe('bloqueado'));
  it('admin any day is direct', () => expect(manualPunchOutcome('2026-11-01', '2026-11-30', true)).toBe('direto'));
});

describe('isHalfVacationDay', () => {
  // Período de um só dia
  it('único dia inteiro (manha→tarde) não é meio dia', () => {
    expect(isHalfVacationDay('2026-12-16', { data_inicio: '2026-12-16', data_fim: '2026-12-16', tipo_inicio: 'manha', tipo_fim: 'tarde' })).toBe(false);
  });
  it('único dia só tarde (tipo_inicio=tarde) é meio dia — caso Sabrina 16/12', () => {
    expect(isHalfVacationDay('2026-12-16', { data_inicio: '2026-12-16', data_fim: '2026-12-16', tipo_inicio: 'tarde', tipo_fim: 'tarde' })).toBe(true);
  });
  it('único dia só manhã (tipo_fim=manha) é meio dia', () => {
    expect(isHalfVacationDay('2026-12-16', { data_inicio: '2026-12-16', data_fim: '2026-12-16', tipo_inicio: 'manha', tipo_fim: 'manha' })).toBe(true);
  });

  // Período multi-dia
  it('primeiro dia com tipo_inicio=tarde é meio dia', () => {
    expect(isHalfVacationDay('2026-12-17', { data_inicio: '2026-12-17', data_fim: '2026-12-18', tipo_inicio: 'tarde', tipo_fim: 'tarde' })).toBe(true);
  });
  it('primeiro dia com tipo_inicio=manha não é meio dia', () => {
    expect(isHalfVacationDay('2026-12-17', { data_inicio: '2026-12-17', data_fim: '2026-12-18', tipo_inicio: 'manha', tipo_fim: 'tarde' })).toBe(false);
  });
  it('último dia com tipo_fim=manha é meio dia', () => {
    expect(isHalfVacationDay('2026-12-18', { data_inicio: '2026-12-17', data_fim: '2026-12-18', tipo_inicio: 'manha', tipo_fim: 'manha' })).toBe(true);
  });
  it('último dia com tipo_fim=tarde não é meio dia', () => {
    expect(isHalfVacationDay('2026-12-18', { data_inicio: '2026-12-17', data_fim: '2026-12-18', tipo_inicio: 'manha', tipo_fim: 'tarde' })).toBe(false);
  });
  it('dia intermédio nunca é meio dia', () => {
    expect(isHalfVacationDay('2026-12-18', { data_inicio: '2026-12-17', data_fim: '2026-12-19', tipo_inicio: 'tarde', tipo_fim: 'manha' })).toBe(false);
  });

  // Defaults: sem tipo_inicio/tipo_fim assume manha/tarde → dia inteiro
  it('sem tipo_inicio/tipo_fim considera dia inteiro', () => {
    expect(isHalfVacationDay('2026-12-16', { data_inicio: '2026-12-16', data_fim: '2026-12-16' })).toBe(false);
  });
});

describe('blockedDayReason', () => {
  const baixas = [{ data_inicio: '2026-11-20', data_fim: '2026-11-20' }];

  it('first and last vacation day (dia inteiro) are blocked', () => {
    const ferias = [{ data_inicio: '2026-11-10', data_fim: '2026-11-14', tipo_inicio: 'manha' as const, tipo_fim: 'tarde' as const }];
    expect(blockedDayReason('2026-11-10', ferias, baixas)).toBe('ferias');
    expect(blockedDayReason('2026-11-14', ferias, baixas)).toBe('ferias');
  });
  it('sick-leave day is blocked', () => {
    expect(blockedDayReason('2026-11-20', [], baixas)).toBe('baixa');
  });
  it('day outside periods is free', () => {
    expect(blockedDayReason('2026-11-15', [], baixas)).toBeNull();
  });

  // Caso Sabrina: 16/12 só tarde — não deve bloquear
  it('16/12 com férias só tarde NÃO é bloqueado (caso Sabrina)', () => {
    const ferias = [{ data_inicio: '2026-12-16', data_fim: '2026-12-16', tipo_inicio: 'tarde' as const, tipo_fim: 'tarde' as const }];
    expect(blockedDayReason('2026-12-16', ferias, [])).toBeNull();
  });
  it('17/12 num período multi-dia com tipo_inicio=manha É bloqueado', () => {
    const ferias = [{ data_inicio: '2026-12-17', data_fim: '2026-12-18', tipo_inicio: 'manha' as const, tipo_fim: 'tarde' as const }];
    expect(blockedDayReason('2026-12-17', ferias, [])).toBe('ferias');
    expect(blockedDayReason('2026-12-18', ferias, [])).toBe('ferias');
  });
  it('primeiro dia com tipo_inicio=tarde NÃO é bloqueado', () => {
    const ferias = [{ data_inicio: '2026-12-17', data_fim: '2026-12-18', tipo_inicio: 'tarde' as const, tipo_fim: 'tarde' as const }];
    expect(blockedDayReason('2026-12-17', ferias, [])).toBeNull();
    // mas o último dia (tipo_fim=tarde) é dia inteiro → bloqueado
    expect(blockedDayReason('2026-12-18', ferias, [])).toBe('ferias');
  });
});

describe('isHalfVacationDate', () => {
  it('16/12 só tarde está na lista como meio dia', () => {
    const ferias = [{ data_inicio: '2026-12-16', data_fim: '2026-12-16', tipo_inicio: 'tarde' as const, tipo_fim: 'tarde' as const }];
    expect(isHalfVacationDate('2026-12-16', ferias)).toBe(true);
  });
  it('dia fora da lista não é meio dia', () => {
    const ferias = [{ data_inicio: '2026-12-16', data_fim: '2026-12-16', tipo_inicio: 'tarde' as const, tipo_fim: 'tarde' as const }];
    expect(isHalfVacationDate('2026-12-15', ferias)).toBe(false);
  });
  it('dia inteiro de férias não é meio dia', () => {
    const ferias = [{ data_inicio: '2026-12-16', data_fim: '2026-12-18', tipo_inicio: 'manha' as const, tipo_fim: 'tarde' as const }];
    expect(isHalfVacationDate('2026-12-17', ferias)).toBe(false);
  });
});

 it('full vacation coverage cannot be hidden by an overlapping half day', () => {
   const periods = [
     { data_inicio: '2026-12-16', data_fim: '2026-12-16', tipo_inicio: 'tarde' as const },
     { data_inicio: '2026-12-16', data_fim: '2026-12-18' },
   ];
   expect(blockedDayReason('2026-12-16', periods, [])).toBe('ferias');
   expect(isHalfVacationDate('2026-12-16', periods)).toBe(false);
 });
 it('medical leave still blocks a half vacation day', () => {
   const period = { data_inicio: '2026-12-16', data_fim: '2026-12-16', tipo_inicio: 'tarde' as const };
   expect(blockedDayReason('2026-12-16', [period], [period])).toBe('baixa');
 });
