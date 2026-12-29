// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { addDays, daysBetween, daysFrom, partsOf } from '@/domain/civil-date';
import type { CivilDate } from '@/domain/civil-date';
import { readCycle } from '@/domain/cycle/cycle';
import type { AnimalHistory } from '@/domain/herd/animal-history';
import { USUAL_HERD_RULES } from '@/domain/herd/herd-rules';
import { DECILITERS_PER_LITER } from '@/domain/milk/liters-entry';
import { milkRestrictionOn } from '@/domain/milk/milk-restriction';
import type { MilkDestination, MilkYield, Milking, Turn } from '@/domain/milk/milking';

import { createRandom } from '@/domain/repeatable-random';
import { SAMPLE_COWS } from './sample-cows';

const PEAK_LITERS = new Map(
  SAMPLE_COWS.filter(({ calvings }) => calvings.length > 0).map((cow) => [cow.id, cow.peakLiters]),
);

const DAYS_OF_HISTORY = 730;
const SEED = 20_260_101;
const PEAK_DAY = 45;
/** Formato da curva de lactação: sobe rápido, desce devagar (curva de Wood). */
const CURVE_SHAPE = 0.22;
const MORNING_SHARE = 0.58;
const DAILY_VARIATION = 0.12;
/** Pasto verde de fevereiro a maio, seca no fim do ano. */
const SEASON_EFFECT = 0.06;
const GREENEST_MONTH = 4;

/** Vaca da ordenha de hoje que deu bem menos do que costuma, para o aviso de queda aparecer. */
const COW_WITH_DROP = 'estrela';
const DROP_IN_LITERS = 3.2;
const MILKED_SO_FAR = 9;

interface CowInMilk {
  id: string;
  /** Litros esperados no dia, antes da variação de cada ordenha. */
  liters: number;
  destination: MilkDestination;
}

/** Dois anos de ordenhas de manhã e de tarde. A de agora fica pela metade, para continuar. */
export function sampleMilkings(
  histories: readonly AnimalHistory[],
  today: CivilDate,
  currentTurn: 'morning' | 'afternoon',
): Milking[] {
  const random = createRandom(SEED);
  const milkingOf = (date: CivilDate, turn: Turn) =>
    milkingOn(date, turn, cowsInMilkOn(date, histories), random);
  const past = daysFrom(addDays(today, -DAYS_OF_HISTORY), DAYS_OF_HISTORY).flatMap((date) => {
    const cows = cowsInMilkOn(date, histories);
    return [milkingOn(date, 'morning', cows, random), milkingOn(date, 'afternoon', cows, random)];
  });
  const earlierToday = currentTurn === 'afternoon' ? [milkingOf(today, 'morning')] : [];
  const now = milkingOf(today, currentTurn);
  const unfinished = { ...now, yields: withDrop(now.yields.slice(0, MILKED_SO_FAR)) };
  return [...past, ...earlierToday, unfinished];
}

function cowsInMilkOn(date: CivilDate, histories: readonly AnimalHistory[]): CowInMilk[] {
  const cows = histories.flatMap((history): CowInMilk[] => {
    const peakLiters = PEAK_LITERS.get(history.animal.id);
    if (peakLiters === undefined) return [];
    const { milkingSince } = readCycle(history, date, USUAL_HERD_RULES);
    if (milkingSince === null) return [];
    return [
      {
        id: history.animal.id,
        liters: peakLiters * lactationCurve(daysBetween(milkingSince, date)) * seasonOf(date),
        destination: milkRestrictionOn(history, date, USUAL_HERD_RULES) ? 'discard' : 'tank',
      },
    ];
  });
  return [
    ...cows.filter(({ destination }) => destination === 'tank'),
    ...cows.filter(({ destination }) => destination === 'discard'),
  ];
}

function milkingOn(
  date: CivilDate,
  turn: Turn,
  cows: readonly CowInMilk[],
  random: () => number,
): Milking {
  const share = turn === 'morning' ? MORNING_SHARE : 1 - MORNING_SHARE;
  const yields = cows.map(({ id, liters, destination }): MilkYield => {
    const variation = 1 + (random() - 0.5) * DAILY_VARIATION;
    const deciliters = Math.round(liters * share * variation * DECILITERS_PER_LITER);
    return { animalId: id, deciliters, destination };
  });
  return { date, turn, yields, skippedIds: [] };
}

/** De 0 a 1, onde 1 é o melhor dia da lactação. */
function lactationCurve(daysInMilk: number): number {
  const progress = (daysInMilk + 1) / PEAK_DAY;
  return progress ** CURVE_SHAPE * Math.exp(CURVE_SHAPE * (1 - progress));
}

function seasonOf(date: CivilDate): number {
  const { month } = partsOf(date);
  return 1 + SEASON_EFFECT * Math.cos(((month - GREENEST_MONTH) / 6) * Math.PI);
}

function withDrop(yields: readonly MilkYield[]): MilkYield[] {
  return yields.map((milkYield) =>
    milkYield.animalId === COW_WITH_DROP
      ? {
          ...milkYield,
          deciliters: milkYield.deciliters - DROP_IN_LITERS * DECILITERS_PER_LITER,
        }
      : milkYield,
  );
}
