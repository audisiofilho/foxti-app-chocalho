// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { CivilDate } from '../civil-date';
import { isMilking, readCycle } from '../cycle/cycle';
import type { AnimalHistory } from '../herd/animal-history';
import type { HerdRules } from '../herd/herd-rules';
import { milkRestrictionOn } from './milk-restriction';
import type { MilkRestriction } from './milk-restriction';

export const TURNS = ['morning', 'afternoon', 'night'] as const;
export type Turn = (typeof TURNS)[number];
export type MilkingsPerDay = 1 | 2 | 3;
export type MilkDestination = 'tank' | 'discard';

export interface MilkYield {
  animalId: string;
  deciliters: number;
  destination: MilkDestination;
}

/** O leite de todas em um horário, na ordem em que as vacas entraram. */
export interface Milking {
  date: CivilDate;
  turn: Turn;
  yields: readonly MilkYield[];
  skippedIds: readonly string[];
}

/** Uma parada da fila: a vaca e, se houver, o motivo para o leite dela ficar fora do tanque. */
export interface MilkingStop {
  animalId: string;
  restriction: MilkRestriction | null;
}

export interface MilkingProgress {
  total: number;
  milked: number;
  skipped: number;
  /** Próxima vaca sem anotação. Nulo quando a fila acabou. */
  nextId: string | null;
}

export function turnsPerDay(milkingsPerDay: MilkingsPerDay): Turn[] {
  return TURNS.slice(0, milkingsPerDay);
}

export function startMilking(date: CivilDate, turn: Turn): Milking {
  return { date, turn, yields: [], skippedIds: [] };
}

/**
 * Monta a fila com as vacas em leite. A ordem é a da última ordenha do mesmo horário, então o
 * aplicativo aprende como elas entram no curral. Quem não pode ir para o tanque fica por último, para
 * o leite dela não passar pelo mesmo balde antes das sadias.
 */
export function queueForMilking(
  histories: readonly AnimalHistory[],
  previous: Milking | null,
  date: CivilDate,
  rules: HerdRules,
): MilkingStop[] {
  const lastOrder = new Map(previous?.yields.map(({ animalId }, index) => [animalId, index]));
  const positionOf = ({ animal }: AnimalHistory) => lastOrder.get(animal.id) ?? lastOrder.size;
  const stops = histories
    .filter((history) => isMilking(readCycle(history, date, rules)))
    .sort((first, second) => positionOf(first) - positionOf(second) || compareTags(first, second))
    .map((history) => ({
      animalId: history.animal.id,
      restriction: milkRestrictionOn(history, date, rules),
    }));
  return [
    ...stops.filter(({ restriction }) => restriction === null),
    ...stops.filter(({ restriction }) => restriction !== null),
  ];
}

export function recordYield(milking: Milking, milkYield: MilkYield): Milking {
  const isCorrection = milking.yields.some(({ animalId }) => animalId === milkYield.animalId);
  return {
    ...milking,
    yields: isCorrection
      ? milking.yields.map((known) => (known.animalId === milkYield.animalId ? milkYield : known))
      : [...milking.yields, milkYield],
    skippedIds: milking.skippedIds.filter((id) => id !== milkYield.animalId),
  };
}

export function skipAnimal(milking: Milking, animalId: string): Milking {
  return {
    ...milking,
    yields: milking.yields.filter((known) => known.animalId !== animalId),
    skippedIds: [...milking.skippedIds.filter((id) => id !== animalId), animalId],
  };
}

export function progressOf(queue: readonly MilkingStop[], milking: Milking): MilkingProgress {
  const milked = queue.filter(({ animalId }) => yieldOf(milking, animalId) !== null).length;
  const skipped = queue.filter(({ animalId }) => milking.skippedIds.includes(animalId)).length;
  return { total: queue.length, milked, skipped, nextId: nextPending(queue, milking, null) };
}

/** Segue a fila a partir da vaca atual e, no fim, volta para as que ficaram para trás. */
export function nextPending(
  queue: readonly MilkingStop[],
  milking: Milking,
  currentId: string | null,
): string | null {
  const currentIndex = queue.findIndex(({ animalId }) => animalId === currentId);
  const fromCurrent = [...queue.slice(currentIndex + 1), ...queue.slice(0, currentIndex + 1)];
  return fromCurrent.find(({ animalId }) => isPending(milking, animalId))?.animalId ?? null;
}

export function yieldOf(milking: Milking, animalId: string): MilkYield | null {
  return milking.yields.find((known) => known.animalId === animalId) ?? null;
}

export function totalOf(milking: Milking, destination: MilkDestination): number {
  return milking.yields
    .filter((milkYield) => milkYield.destination === destination)
    .reduce((total, { deciliters }) => total + deciliters, 0);
}

/** A ordenha anterior no mesmo horário. De manhã se compara com a manhã. */
export function previousMilking(milkings: readonly Milking[], { date, turn }: Milking) {
  return milkings
    .filter((other) => other.turn === turn && other.date < date && other.yields.length > 0)
    .reduce<Milking | null>(
      (latest, other) => (latest === null || other.date > latest.date ? other : latest),
      null,
    );
}

function isPending(milking: Milking, animalId: string): boolean {
  return yieldOf(milking, animalId) === null && !milking.skippedIds.includes(animalId);
}

function compareTags(first: AnimalHistory, second: AnimalHistory): number {
  return first.animal.tag.localeCompare(second.animal.tag, 'pt-BR', { numeric: true });
}
