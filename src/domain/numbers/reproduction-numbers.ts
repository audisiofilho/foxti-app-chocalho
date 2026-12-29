// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { daysBetween } from '../civil-date';
import type { CivilDate } from '../civil-date';
import { isInHerd, readCycle } from '../cycle/cycle';
import type { AnimalHistory } from '../herd/animal-history';
import type { HerdRules } from '../herd/herd-rules';

export interface AnimalDaysOpen {
  animalId: string;
  days: number;
  /** Verdadeiro enquanto ela não emprenha: a conta ainda está correndo. */
  isCounting: boolean;
}

export interface ReproductionNumbers {
  /** Média, em dias, do intervalo mais recente de cada vaca. Nulo sem dois partos anotados. */
  calvingInterval: number | null;
  averageDaysOpen: number | null;
  daysOpen: AnimalDaysOpen[];
}

export function reproductionNumbers(
  histories: readonly AnimalHistory[],
  today: CivilDate,
  rules: HerdRules,
): ReproductionNumbers {
  const active = histories
    .map((history) => ({ animalId: history.animal.id, cycle: readCycle(history, today, rules) }))
    .filter(({ cycle }) => isInHerd(cycle));
  const intervals = active.flatMap(({ cycle }) => lastCalvingInterval(cycle.calvings) ?? []);
  const daysOpen = active
    .flatMap(({ animalId, cycle }): AnimalDaysOpen[] => {
      const lastCalving = cycle.calvings.at(-1);
      if (lastCalving === undefined) return [];
      return cycle.reproduction.kind === 'open'
        ? [{ animalId, days: daysBetween(lastCalving, today), isCounting: true }]
        : [
            {
              animalId,
              days: daysBetween(lastCalving, cycle.reproduction.bredOn),
              isCounting: false,
            },
          ];
    })
    .sort((first, second) => second.days - first.days);
  return {
    calvingInterval: averageOf(intervals),
    averageDaysOpen: averageOf(daysOpen.map(({ days }) => days)),
    daysOpen,
  };
}

export function lastCalvingInterval(calvings: readonly CivilDate[]): number | null {
  const [previous, last] = calvings.slice(-2);
  return previous !== undefined && last !== undefined ? daysBetween(previous, last) : null;
}

function averageOf(values: readonly number[]): number | null {
  if (values.length === 0) return null;
  return Math.round(values.reduce((total, value) => total + value, 0) / values.length);
}
