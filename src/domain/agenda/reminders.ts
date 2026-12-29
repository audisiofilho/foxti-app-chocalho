// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { addDays, daysFrom } from '../civil-date';
import type { CivilDate } from '../civil-date';
import { isPendingOn } from './agenda';
import type { Task } from './task';

/** Um toque do chocalho por dia, com tudo o que há para fazer. */
export interface DailyReminder {
  date: CivilDate;
  tasks: Task[];
}

/** O celular guarda os toques deste tanto de dias. Abrir o aplicativo renova a conta. */
export const REMINDER_HORIZON_DAYS = 30;

export function planReminders(
  tasks: readonly Task[],
  today: CivilDate,
  hasTodayReminderPassed: boolean,
): DailyReminder[] {
  const firstDay = hasTodayReminderPassed ? addDays(today, 1) : today;
  return daysFrom(firstDay, REMINDER_HORIZON_DAYS)
    .map((date) => ({ date, tasks: tasks.filter((task) => isPendingOn(task, date)) }))
    .filter((reminder) => reminder.tasks.length > 0);
}
