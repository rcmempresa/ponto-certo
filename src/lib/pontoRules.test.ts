import { describe, expect, it } from 'vitest';
import { manualPunchOutcome } from './pontoRules';

describe('manualPunchOutcome', () => {
  it('employee same day is direct', () => expect(manualPunchOutcome('2026-11-30', '2026-11-30', false)).toBe('direto'));
  it('employee past day becomes a request', () => expect(manualPunchOutcome('2026-11-29', '2026-11-30', false)).toBe('pedido'));
  it('employee future day is blocked', () => expect(manualPunchOutcome('2026-12-01', '2026-11-30', false)).toBe('bloqueado'));
  it('admin any day is direct', () => expect(manualPunchOutcome('2026-11-01', '2026-11-30', true)).toBe('direto'));
});
