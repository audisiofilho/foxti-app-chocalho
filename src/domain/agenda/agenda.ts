// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { addDays, latest } from '../civil-date';
import type { CivilDate } from '../civil-date';
import { isInHerd, readCycle } from '../cycle/cycle';
import type { AnimalHistory } from '../herd/animal-history';
import type { HerdRules } from '../herd/herd-rules';
import { TASK_KINDS } from './task';
import type { Task, TaskDecision } from './task';
import { TASK_RULES } from './task-rules';

export interface Agenda {
  overdue: Task[];
  today: Task[];
  upcoming: Task[];
}

export const UPCOMING_DAYS = 7;

/** Todos os avisos em aberto do rebanho, com as decisões do produtor já aplicadas. */
export function planTasks(
  histories: readonly AnimalHistory[],
  decisions: readonly TaskDecision[],
  today: CivilDate,
  rules: HerdRules,
): Task[] {
  const decisionByTask = new Map(decisions.map((decision) => [decision.taskId, decision]));
  return histories
    .flatMap((history) => tasksOf(history, today, rules))
    .flatMap((task) => applyDecision(task, decisionByTask.get(task.id)))
    .sort(compareTasks);
}

export function organizeAgenda(tasks: readonly Task[], today: CivilDate): Agenda {
  const lastUpcomingDay = addDays(today, UPCOMING_DAYS);
  return {
    overdue: tasks.filter((task) => isPendingOn(task, today) && task.dueOn < today),
    today: tasks
      .filter((task) => isPendingOn(task, today) && task.dueOn >= today)
      .sort(compareUrgency),
    upcoming: tasks.filter((task) => task.startsOn > today && task.startsOn <= lastUpcomingDay),
  };
}

/** O que ainda estará por fazer naquele dia, se ninguém resolver nada até lá. */
export function isPendingOn(task: Task, date: CivilDate): boolean {
  return task.startsOn <= date && (!task.expires || date <= task.dueOn);
}

function tasksOf(history: AnimalHistory, today: CivilDate, rules: HerdRules): Task[] {
  const cycle = readCycle(history, today, rules);
  if (!isInHerd(cycle)) return [];
  return TASK_RULES.flatMap((rule) => rule({ history, cycle, today, rules })).filter(
    (task) => !task.expires || task.dueOn >= today,
  );
}

function applyDecision(task: Task, decision: TaskDecision | undefined): Task[] {
  if (decision === undefined) return [task];
  if (decision.postponedTo === null) return [];
  return [
    {
      ...task,
      startsOn: decision.postponedTo,
      dueOn: latest(task.dueOn, decision.postponedTo),
    },
  ];
}

function compareTasks(first: Task, second: Task): number {
  if (first.startsOn !== second.startsOn) return first.startsOn < second.startsOn ? -1 : 1;
  return compareUrgency(first, second);
}

/** Parto e inseminação não esperam. Vacina e desmama, sim. */
function compareUrgency(first: Task, second: Task): number {
  return TASK_KINDS.indexOf(first.kind) - TASK_KINDS.indexOf(second.kind);
}
