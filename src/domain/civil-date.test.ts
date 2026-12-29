// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';

import {
  InvalidCivilDateError,
  addDays,
  addMonths,
  calendarWeeksOf,
  civilDateOf,
  dayOfWeek,
  daysBetween,
  isCivilDate,
  monthOf,
  monthsBetween,
  parseCivilDate,
} from './civil-date';

const day = parseCivilDate;

describe('dia civil', () => {
  it('recusa dia que não existe no calendário', () => {
    expect(isCivilDate('2026-02-29')).toBe(false);
    expect(isCivilDate('2028-02-29')).toBe(true);
    expect(isCivilDate('29/12/2026')).toBe(false);
    expect(() => parseCivilDate('2026-13-01')).toThrow(InvalidCivilDateError);
  });

  it('usa o dia do relógio do aparelho, mesmo perto da meia-noite', () => {
    expect(civilDateOf(new Date(2026, 11, 31, 23, 59))).toBe('2026-12-31');
    expect(civilDateOf(new Date(2027, 0, 1, 0, 1))).toBe('2027-01-01');
  });

  it('soma dias atravessando mês, ano e 29 de fevereiro', () => {
    expect(addDays(day('2026-12-29'), 5)).toBe('2027-01-03');
    expect(addDays(day('2028-02-28'), 1)).toBe('2028-02-29');
    expect(addDays(day('2026-03-01'), -1)).toBe('2026-02-28');
  });

  it('não perde nem ganha dia na antiga virada do horário de verão', () => {
    expect(daysBetween(day('2018-11-03'), day('2018-11-05'))).toBe(2);
    expect(addDays(day('2018-11-03'), 1)).toBe('2018-11-04');
  });

  it('soma meses sem inventar dia 31', () => {
    expect(addMonths(day('2026-08-31'), 6)).toBe('2027-02-28');
    expect(addMonths(day('2026-01-15'), -1)).toBe('2025-12-15');
  });

  it('conta só os meses completos', () => {
    expect(monthsBetween(day('2026-05-10'), day('2026-08-09'))).toBe(2);
    expect(monthsBetween(day('2026-05-10'), day('2026-08-10'))).toBe(3);
  });

  it('sabe o dia da semana', () => {
    expect(dayOfWeek(day('2026-12-29'))).toBe(2);
    expect(dayOfWeek(day('2027-01-03'))).toBe(0);
  });

  it('monta as semanas do mês de domingo a sábado', () => {
    const weeks = calendarWeeksOf(monthOf(day('2026-12-29')));
    expect(weeks[0]?.[0]).toBe('2026-11-29');
    expect(weeks.at(-1)?.at(-1)).toBe('2027-01-02');
    expect(weeks.every((week) => week.length === 7)).toBe(true);
  });
});
