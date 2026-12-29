// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { organizeAgenda, planTasks } from '../agenda/agenda';
import type { Agenda } from '../agenda/agenda';
import type { Task } from '../agenda/task';
import type { CivilDate } from '../civil-date';
import { isInHerd, readCycle } from '../cycle/cycle';
import type { CycleStatus } from '../cycle/cycle';
import type { AnimalHistory } from './animal-history';
import { historiesOf } from './animal-history';
import type { HerdNotebook } from './herd-notebook';

export interface HerdMember {
  history: AnimalHistory;
  cycle: CycleStatus;
}

/** O rebanho lido de uma vez: quem está nele, em que ponto do ciclo e o que há para fazer. */
export interface HerdOverview {
  /** Todos os que já passaram pelo caderno, inclusive vendidos e mortos. */
  members: ReadonlyMap<string, HerdMember>;
  /** Só quem está no rebanho hoje. */
  active: readonly HerdMember[];
  histories: readonly AnimalHistory[];
  tasks: readonly Task[];
  agenda: Agenda;
}

export function overviewOf(notebook: HerdNotebook, today: CivilDate): HerdOverview {
  const { animals, decisions, events, settings } = notebook;
  const members = historiesOf(animals, events).map((history) => ({
    history,
    cycle: readCycle(history, today, settings.rules),
  }));
  const active = members.filter(({ cycle }) => isInHerd(cycle));
  const histories = active.map(({ history }) => history);
  const tasks = planTasks(histories, decisions, today, settings.rules);
  return {
    members: new Map(members.map((member) => [member.history.animal.id, member])),
    active,
    histories,
    tasks,
    agenda: organizeAgenda(tasks, today),
  };
}
