// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { EVENT_THAT_RESOLVES } from '../agenda/task';
import type { Task } from '../agenda/task';
import { UPCOMING_DAYS } from '../agenda/agenda';
import { addDays } from '../civil-date';
import type { CivilDate } from '../civil-date';
import { isInHerd, isMilking, readCycle } from '../cycle/cycle';
import type { CycleStatus } from '../cycle/cycle';
import type { AnimalHistory } from '../herd/animal-history';
import type { HerdEventType } from '../herd/herd-event';
import type { HerdRules } from '../herd/herd-rules';

export interface AnimalChoices {
  /** Quem tem aviso deste acontecimento em aberto ou para os próximos dias. */
  likely: AnimalHistory[];
  others: AnimalHistory[];
}

/** Com quem isso pode ter acontecido, com as mais prováveis na frente. */
export function animalsFor(
  type: HerdEventType,
  histories: readonly AnimalHistory[],
  tasks: readonly Task[],
  today: CivilDate,
  rules: HerdRules,
): AnimalChoices {
  const horizon = addDays(today, UPCOMING_DAYS);
  const likelyIds = tasks
    .filter((task) => task.startsOn <= horizon && resolves(type, task))
    .map(({ animalId }) => animalId);
  const possible = histories.filter((history) =>
    canHappenTo(type, history, readCycle(history, today, rules)),
  );
  return {
    likely: possible
      .filter(({ animal }) => likelyIds.includes(animal.id))
      .sort(
        (first, second) => likelyIds.indexOf(first.animal.id) - likelyIds.indexOf(second.animal.id),
      ),
    others: possible.filter(({ animal }) => !likelyIds.includes(animal.id)),
  };
}

export function canHappenTo(
  type: HerdEventType,
  { animal, events }: AnimalHistory,
  cycle: CycleStatus,
): boolean {
  if (!isInHerd(cycle)) return false;
  switch (type) {
    case 'calving':
    case 'heat':
    case 'insemination':
    case 'mating':
    case 'pregnancyCheck':
      return animal.sex === 'female' && cycle.stage !== 'calf';
    case 'dryOff':
      return isMilking(cycle);
    case 'weaning':
      return (
        (cycle.stage === 'calf' || cycle.stage === 'male') &&
        !events.some((event) => event.type === 'weaning')
      );
    case 'vaccination':
    case 'treatment':
    case 'sale':
    case 'death':
      return true;
  }
}

function resolves(type: HerdEventType, task: Task): boolean {
  const breeding: HerdEventType[] = ['insemination', 'mating'];
  if (task.kind === 'breed') return breeding.includes(type);
  return EVENT_THAT_RESOLVES[task.kind] === type;
}
