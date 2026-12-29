// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { CivilDate } from '../civil-date';
import { findMilkDrops } from './milk-drop';
import type { MilkDrop } from './milk-drop';
import { previousMilking, totalOf } from './milking';
import type { Milking } from './milking';

export interface MilkingSummary {
  tank: number;
  discard: number;
  milkedCount: number;
  skippedIds: readonly string[];
  /** Diferença do tanque para a última ordenha do mesmo horário. */
  comparison: { previousDate: CivilDate; difference: number } | null;
  drops: MilkDrop[];
}

export function summarizeMilking(milking: Milking, milkings: readonly Milking[]): MilkingSummary {
  const previous = previousMilking(milkings, milking);
  const tank = totalOf(milking, 'tank');
  return {
    tank,
    discard: totalOf(milking, 'discard'),
    milkedCount: milking.yields.length,
    skippedIds: milking.skippedIds,
    comparison: previous && {
      previousDate: previous.date,
      difference: tank - totalOf(previous, 'tank'),
    },
    drops: findMilkDrops(milking, milkings),
  };
}
