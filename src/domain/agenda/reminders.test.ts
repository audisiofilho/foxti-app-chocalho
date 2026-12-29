// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';

import { day } from '@/testing/herd-builders';

import { REMINDER_HORIZON_DAYS, planReminders } from './reminders';
import type { Task } from './task';

const today = day('2026-06-10');

const task = (kind: Task['kind'], startsOn: string, dueOn: string, expires = false): Task => ({
  id: `${kind}:${startsOn}`,
  kind,
  animalId: 'mimosa',
  vaccine: null,
  startsOn: day(startsOn),
  dueOn: day(dueOn),
  expires,
});

describe('toque diário do chocalho', () => {
  it('repete o que ficou por fazer e para de falar do que venceu', () => {
    const reminders = planReminders(
      [
        task('dryOff', '2026-06-12', '2026-06-12'),
        task('watchHeat', '2026-06-11', '2026-06-13', true),
      ],
      today,
      false,
    );
    const kindsOn = (date: string) =>
      reminders.find((reminder) => reminder.date === date)?.tasks.map(({ kind }) => kind);
    expect(kindsOn('2026-06-10')).toBeUndefined();
    expect(kindsOn('2026-06-11')).toEqual(['watchHeat']);
    expect(kindsOn('2026-06-12')).toEqual(['dryOff', 'watchHeat']);
    expect(kindsOn('2026-06-14')).toEqual(['dryOff']);
  });

  it('não toca hoje quando a hora já passou', () => {
    const pending = [task('dryOff', '2026-06-09', '2026-06-09')];
    expect(planReminders(pending, today, false)[0]?.date).toBe('2026-06-10');
    expect(planReminders(pending, today, true)[0]?.date).toBe('2026-06-11');
  });

  it('não enche o celular de toques: guarda só os próximos dias', () => {
    const pending = [task('dryOff', '2026-06-09', '2026-06-09')];
    expect(planReminders(pending, today, false)).toHaveLength(REMINDER_HORIZON_DAYS);
  });
});
