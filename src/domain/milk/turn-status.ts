// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { CivilDate } from '../civil-date';
import type { AnimalHistory } from '../herd/animal-history';
import type { HerdRules } from '../herd/herd-rules';
import { previousMilking, progressOf, queueForMilking, startMilking } from './milking';
import type { Milking, MilkingProgress, MilkingStop, Turn } from './milking';

/** Uma ordenha do dia: o que já foi anotado, a fila e quanto falta. */
export interface TurnStatus {
  milking: Milking;
  queue: readonly MilkingStop[];
  progress: MilkingProgress;
  isStarted: boolean;
  isFinished: boolean;
}

export function turnStatusOf(
  histories: readonly AnimalHistory[],
  milkings: readonly Milking[],
  { date, turn }: { date: CivilDate; turn: Turn },
  rules: HerdRules,
): TurnStatus {
  const milking =
    milkings.find((known) => known.date === date && known.turn === turn) ??
    startMilking(date, turn);
  const queue = queueForMilking(histories, previousMilking(milkings, milking), date, rules);
  const progress = progressOf(queue, milking);
  const isStarted = progress.milked + progress.skipped > 0;
  return { milking, queue, progress, isStarted, isFinished: isStarted && progress.nextId === null };
}
