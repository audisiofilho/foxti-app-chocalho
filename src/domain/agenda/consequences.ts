// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { CivilDate } from '../civil-date';
import type { HerdNotebook } from '../herd/herd-notebook';
import { overviewOf } from '../herd/herd-overview';
import { applyChange } from '../herd/notebook-change';
import type { NotebookChange } from '../herd/notebook-change';
import type { Task } from './task';

/** Os avisos que nascem desta anotação, para mostrar antes de gravar. */
export function tasksBornFrom(
  change: NotebookChange,
  notebook: HerdNotebook,
  currentTasks: readonly Task[],
  today: CivilDate,
): Task[] {
  const known = new Set(currentTasks.map(({ id }) => id));
  const { tasks } = overviewOf(applyChange(notebook, change), today);
  return tasks.filter(({ id }) => !known.has(id));
}
