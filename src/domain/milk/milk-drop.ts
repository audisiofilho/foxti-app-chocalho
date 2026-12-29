// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { yieldOf } from './milking';
import type { Milking } from './milking';

export interface MilkDrop {
  animalId: string;
  deciliters: number;
  usualDeciliters: number;
}

const MILKINGS_TO_COMPARE = 5;
const FEWEST_MILKINGS_TO_COMPARE = 3;
const NOTICEABLE_DROP_RATIO = 0.2;
const NOTICEABLE_DROP_DECILITERS = 15;

/** Quem deu bem menos do que costuma dar naquele horário, da maior queda para a menor. */
export function findMilkDrops(milking: Milking, milkings: readonly Milking[]): MilkDrop[] {
  const earlier = milkings
    .filter((other) => other.turn === milking.turn && other.date < milking.date)
    .sort((first, second) => (first.date < second.date ? 1 : -1));
  return milking.yields
    .flatMap(({ animalId, deciliters }) => {
      const usualDeciliters = usualYield(earlier, animalId);
      if (usualDeciliters === null) return [];
      return isNoticeable(usualDeciliters - deciliters, usualDeciliters)
        ? [{ animalId, deciliters, usualDeciliters }]
        : [];
    })
    .sort((first, second) => droppedDeciliters(second) - droppedDeciliters(first));
}

export function droppedDeciliters({ deciliters, usualDeciliters }: MilkDrop): number {
  return usualDeciliters - deciliters;
}

function usualYield(newestFirst: readonly Milking[], animalId: string): number | null {
  const recent = newestFirst
    .flatMap((milking) => yieldOf(milking, animalId)?.deciliters ?? [])
    .slice(0, MILKINGS_TO_COMPARE);
  if (recent.length < FEWEST_MILKINGS_TO_COMPARE) return null;
  return Math.round(recent.reduce((total, value) => total + value, 0) / recent.length);
}

function isNoticeable(drop: number, usual: number): boolean {
  return drop >= NOTICEABLE_DROP_DECILITERS && drop >= usual * NOTICEABLE_DROP_RATIO;
}
