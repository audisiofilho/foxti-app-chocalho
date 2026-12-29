// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import {
  addDays,
  addMonths,
  civilDateFrom,
  daysBetween,
  firstDayOf,
  latest,
  monthOf,
  partsOf,
} from '../civil-date';
import type { CivilDate, CivilMonth } from '../civil-date';
import { isInHerd, isMilking, readCycle } from '../cycle/cycle';
import type { CycleStatus, Stage } from '../cycle/cycle';
import type { AnimalHistory } from '../herd/animal-history';
import type { HerdRules } from '../herd/herd-rules';

export interface ExpectedCalving {
  animalId: string;
  on: CivilDate;
  /** Lugar no ano: 0 é 1º de janeiro, 0,5 é o meio do ano. */
  yearFraction: number;
  isConfirmed: boolean;
}

export interface WheelMonth {
  month: CivilMonth;
  /** Vacas dando leite no meio do mês, pela previsão de hoje. */
  milkingCount: number;
}

export interface HerdWheel {
  todayFraction: number;
  calvings: ExpectedCalving[];
  /** Fêmeas sem parto previsto, que ficam no centro da roda. */
  withoutCalving: { animalId: string; stage: Stage }[];
  /** Do mês atual até completar um ano. */
  months: WheelMonth[];
  milkingToday: number;
  /** Primeiro mês em que vai faltar leite. Nulo quando o ano está coberto. */
  shortage: WheelMonth | null;
}

const MONTHS_ON_WHEEL = 12;
const MIDDLE_OF_MONTH_OFFSET = 14;
const USUAL_LACTATION_DAYS = 305;
/** Abaixo disso, em relação a hoje, o mês conta como falta de leite. */
const SHORTAGE_RATIO = 0.75;

export function buildHerdWheel(
  histories: readonly AnimalHistory[],
  today: CivilDate,
  rules: HerdRules,
): HerdWheel {
  const females = histories
    .map((history) => ({ animalId: history.animal.id, cycle: readCycle(history, today, rules) }))
    .filter(({ cycle }) => isInHerd(cycle) && cycle.stage !== 'male');
  const cycles = females.map(({ cycle }) => cycle);
  const milkingToday = cycles.filter(isMilking).length;
  const months = forecastMonths(cycles, today, rules);
  return {
    todayFraction: yearFractionOf(today),
    calvings: females
      .flatMap(({ animalId, cycle }) => expectedCalvingOf(animalId, cycle, today))
      .sort((first, second) => (first.on < second.on ? -1 : 1)),
    withoutCalving: females
      .filter(({ cycle }) => cycle.reproduction.kind === 'open')
      .map(({ animalId, cycle }) => ({ animalId, stage: cycle.stage })),
    months,
    milkingToday,
    shortage:
      months.find(({ milkingCount }) => milkingCount < milkingToday * SHORTAGE_RATIO) ?? null,
  };
}

export function yearFractionOf(date: CivilDate): number {
  const { year } = partsOf(date);
  const newYear = civilDateFrom({ year, month: 1, day: 1 });
  const nextNewYear = civilDateFrom({ year: year + 1, month: 1, day: 1 });
  return daysBetween(newYear, date) / daysBetween(newYear, nextNewYear);
}

/** Parto que já passou do dia fica no ponteiro de hoje, e não um ano à frente. */
function expectedCalvingOf(
  animalId: string,
  { reproduction }: CycleStatus,
  today: CivilDate,
): ExpectedCalving[] {
  if (reproduction.kind === 'open') return [];
  const on = reproduction.calvingOn;
  return [
    {
      animalId,
      on,
      yearFraction: yearFractionOf(latest(on, today)),
      isConfirmed: reproduction.kind === 'pregnant',
    },
  ];
}

function forecastMonths(
  cycles: readonly CycleStatus[],
  today: CivilDate,
  rules: HerdRules,
): WheelMonth[] {
  const currentMonth = firstDayOf(monthOf(today));
  return Array.from({ length: MONTHS_ON_WHEEL }, (_, index) => {
    const firstDay = addMonths(currentMonth, index);
    const reference = latest(addDays(firstDay, MIDDLE_OF_MONTH_OFFSET), today);
    return {
      month: monthOf(firstDay),
      milkingCount: cycles.filter((cycle) => willBeMilking(cycle, reference, today, rules)).length,
    };
  });
}

function willBeMilking(
  cycle: CycleStatus,
  date: CivilDate,
  today: CivilDate,
  rules: HerdRules,
): boolean {
  if (date <= today) return isMilking(cycle);
  const { milkingSince, reproduction } = cycle;
  if (reproduction.kind !== 'open') {
    if (date >= reproduction.calvingOn) {
      return date < addDays(reproduction.calvingOn, USUAL_LACTATION_DAYS);
    }
    return milkingSince !== null && date < addDays(reproduction.calvingOn, -rules.dryPeriodDays);
  }
  return milkingSince !== null && date < addDays(milkingSince, USUAL_LACTATION_DAYS);
}
