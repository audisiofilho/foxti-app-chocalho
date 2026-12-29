// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { DailyReminder } from '@/domain/agenda/reminders';
import type { Task } from '@/domain/agenda/task';

import { countOf, listOf } from './quantities';
import { taskName } from './task-texts';

const LONGEST_NAME_LIST = 3;
const JOBS_SHOWN = 4;

export interface ReminderText {
  title: string;
  body: string;
}

/** O toque do celular: quantas coisas e quais, para decidir sem abrir o aplicativo. */
export function reminderText(
  { tasks }: Pick<DailyReminder, 'tasks'>,
  nameOf: (animalId: string) => string,
): ReminderText {
  const jobs = new Map<string, Task[]>();
  for (const task of tasks) {
    const name = taskName(task);
    jobs.set(name, [...(jobs.get(name) ?? []), task]);
  }
  const lines = [...jobs].map(([name, group]) => {
    const animals = group.map(({ animalId }) => nameOf(animalId));
    return animals.length > LONGEST_NAME_LIST
      ? `${name}: ${animals.length} animais`
      : `${name}: ${listOf(animals)}`;
  });
  const hidden = lines.length - JOBS_SHOWN;
  return {
    title: `${countOf(jobs.size, 'coisa', 'coisas')} para fazer no curral`,
    body: [...lines.slice(0, JOBS_SHOWN), ...(hidden > 0 ? [`E mais ${hidden}`] : [])].join('. '),
  };
}
