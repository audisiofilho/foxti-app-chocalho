// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { CivilDate } from '../civil-date';
import { yieldOf } from './milking';
import type { Milking } from './milking';

export interface LastYield {
  date: CivilDate;
  deciliters: number;
}

/** Quanto a vaca deu na última vez, no mesmo horário. Nulo na primeira ordenha dela. */
export function lastYieldBefore(
  milking: Milking,
  milkings: readonly Milking[],
  animalId: string,
): LastYield | null {
  return milkings.reduce<LastYield | null>((latest, other) => {
    if (other.turn !== milking.turn || other.date >= milking.date) return latest;
    if (latest !== null && latest.date > other.date) return latest;
    const milkYield = yieldOf(other, animalId);
    return milkYield ? { date: other.date, deciliters: milkYield.deciliters } : latest;
  }, null);
}
