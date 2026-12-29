// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { monthOf } from '../civil-date';
import type { CivilDate, CivilMonth } from '../civil-date';
import { DECILITERS_PER_LITER } from '../milk/liters-entry';
import { totalOf } from '../milk/milking';
import type { Milking } from '../milk/milking';

export interface DailyMilk {
  date: CivilDate;
  tank: number;
  discard: number;
  milkedCount: number;
}

export interface AnimalAverage {
  animalId: string;
  /** Média por dia, em décimos de litro. */
  decilitersPerDay: number;
}

export interface AnimalDay {
  date: CivilDate;
  deciliters: number;
}

/** Preço combinado com o laticínio. Vale do dia informado até o próximo preço. */
export interface MilkPrice {
  since: CivilDate;
  centsPerLiter: number;
}

export function dailyMilk(milkings: readonly Milking[], days: readonly CivilDate[]): DailyMilk[] {
  return days.map((date) => {
    const ofDay = milkings.filter((milking) => milking.date === date);
    const sum = (destination: 'tank' | 'discard') =>
      ofDay.reduce((total, milking) => total + totalOf(milking, destination), 0);
    const milkedIds = new Set(ofDay.flatMap(({ yields }) => yields.map((known) => known.animalId)));
    return { date, tank: sum('tank'), discard: sum('discard'), milkedCount: milkedIds.size };
  });
}

/** Leite do dia dividido pelas vacas ordenhadas. Nulo em dia sem ordenha. */
export function averagePerCow({ tank, discard, milkedCount }: DailyMilk): number | null {
  return milkedCount === 0 ? null : Math.round((tank + discard) / milkedCount);
}

export function animalDays(milkings: readonly Milking[], animalId: string): AnimalDay[] {
  const totalByDay = new Map<CivilDate, number>();
  for (const { date, yields } of milkings) {
    const milkYield = yields.find((known) => known.animalId === animalId);
    if (milkYield) totalByDay.set(date, (totalByDay.get(date) ?? 0) + milkYield.deciliters);
  }
  return [...totalByDay]
    .map(([date, deciliters]) => ({ date, deciliters }))
    .sort((first, second) => (first.date < second.date ? -1 : 1));
}

/** Da que dá mais para a que dá menos, pela média dos dias em que foi ordenhada. */
export function rankCows(milkings: readonly Milking[]): AnimalAverage[] {
  const ids = new Set(milkings.flatMap(({ yields }) => yields.map((known) => known.animalId)));
  return [...ids]
    .map((animalId) => {
      const days = animalDays(milkings, animalId);
      const total = days.reduce((sum, { deciliters }) => sum + deciliters, 0);
      return { animalId, decilitersPerDay: Math.round(total / days.length) };
    })
    .sort((first, second) => second.decilitersPerDay - first.decilitersPerDay);
}

/** Renda do leite entregue no mês, em centavos. Descarte não entra. */
export function milkIncomeOf(
  month: CivilMonth,
  milkings: readonly Milking[],
  prices: readonly MilkPrice[],
): number {
  const income = milkings
    .filter(({ date }) => monthOf(date) === month)
    .reduce((total, milking) => {
      const liters = totalOf(milking, 'tank') / DECILITERS_PER_LITER;
      return total + liters * priceOn(milking.date, prices);
    }, 0);
  return Math.round(income);
}

/** Antes do primeiro preço anotado, vale o mais antigo que existe. */
export function priceOn(date: CivilDate, prices: readonly MilkPrice[]): number {
  const oldestFirst = [...prices].sort((first, second) => (first.since < second.since ? -1 : 1));
  const current = oldestFirst.filter(({ since }) => since <= date).at(-1) ?? oldestFirst[0];
  return current?.centsPerLiter ?? 0;
}

export function withPrice(prices: readonly MilkPrice[], price: MilkPrice): MilkPrice[] {
  return [...prices.filter(({ since }) => since !== price.since), price];
}
