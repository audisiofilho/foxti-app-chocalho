// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { Task } from './task';

/** Um ou mais avisos iguais, resolvidos com um toque só. */
export interface TaskGroup {
  id: string;
  first: Task;
  tasks: readonly Task[];
}

/** Vacina se dá no rebanho inteiro: vinte avisos iguais viram um. Os outros ficam por animal. */
export function groupTasks(tasks: readonly Task[]): TaskGroup[] {
  const groups = new Map<string, Task[]>();
  for (const task of tasks) {
    const id = task.vaccine === null ? task.id : `${task.kind}:${task.vaccine}:${task.startsOn}`;
    groups.set(id, [...(groups.get(id) ?? []), task]);
  }
  return [...groups].flatMap(([id, grouped]) => {
    const [first] = grouped;
    return first ? [{ id, first, tasks: grouped }] : [];
  });
}
