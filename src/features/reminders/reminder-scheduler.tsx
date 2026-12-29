// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useEffect } from 'react';

import { planReminders } from '@/domain/agenda/reminders';
import type { CivilDate } from '@/domain/civil-date';
import type { ReminderSettings } from '@/domain/herd/farm-settings';
import type { HerdOverview } from '@/domain/herd/herd-overview';
import { useHerdBook } from '@/herd-book/herd-book';
import { hasSystemReminders, scheduleReminders } from '@/platform/reminders';
import type { PlannedReminder } from '@/platform/reminders';
import { animalLabel } from '@/texts/herd-words';
import { reminderText } from '@/texts/reminder-texts';

/** Espera a sequência de anotações acabar antes de refazer os toques. */
const QUIET_MILLISECONDS = 1500;

/** Cada mudança no caderno refaz os toques guardados no celular. */
export function ReminderScheduler() {
  const { herd, notebook, today } = useHerdBook();
  const { reminder } = notebook.settings;
  useEffect(() => {
    if (!hasSystemReminders) return undefined;
    const timer = setTimeout(() => {
      const planned = reminder.isOn ? planFor(herd, today, reminder) : [];
      // Sem permissão, o Android guarda e não toca. Não há o que avisar aqui: Ajustes mostra isso.
      scheduleReminders(planned, reminder).catch(() => undefined);
    }, QUIET_MILLISECONDS);
    return () => {
      clearTimeout(timer);
    };
  }, [herd, reminder, today]);
  return null;
}

function planFor(
  { members, tasks }: HerdOverview,
  today: CivilDate,
  { hour, minute }: ReminderSettings,
): PlannedReminder[] {
  const now = new Date();
  const hasPassed = now.getHours() * 60 + now.getMinutes() >= hour * 60 + minute;
  const nameOf = (animalId: string) => {
    const animal = members.get(animalId)?.history.animal;
    return animal ? animalLabel(animal) : '';
  };
  return planReminders(tasks, today, hasPassed).map((daily) => ({
    date: daily.date,
    ...reminderText(daily, nameOf),
  }));
}
