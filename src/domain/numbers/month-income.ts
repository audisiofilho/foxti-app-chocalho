// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { addDays, addMonths, firstDayOf, monthOf } from '../civil-date';
import type { CivilDate, CivilMonth } from '../civil-date';
import { totalOf } from '../milk/milking';
import type { Milking } from '../milk/milking';
import { milkIncomeBetween } from './daily-milk';
import type { MilkPrice, Period } from './daily-milk';

export interface MonthIncome {
  month: CivilMonth;
  /** Último dia que entrou na conta. */
  through: CivilDate;
  cents: number;
  tankDeciliters: number;
  /** O mês anterior até o mesmo dia. Nulo se não há ordenha anotada nele. */
  previousCents: number | null;
}

/** Renda do mês até ontem, porque o dia de hoje ainda não fechou. No dia 1º, mostra o mês que acabou. */
export function monthIncomeUntil(
  today: CivilDate,
  milkings: readonly Milking[],
  prices: readonly MilkPrice[],
): MonthIncome {
  const through = addDays(today, -1);
  const month = monthOf(through);
  const current: Period = { from: firstDayOf(month), to: through };
  const previous: Period = { from: addMonths(current.from, -1), to: addMonths(through, -1) };
  const deliveredIn = ({ from, to }: Period) =>
    milkings
      .filter(({ date }) => date >= from && date <= to)
      .reduce((total, milking) => total + totalOf(milking, 'tank'), 0);
  return {
    month,
    through,
    cents: milkIncomeBetween(current, milkings, prices),
    tankDeciliters: deliveredIn(current),
    previousCents: deliveredIn(previous) > 0 ? milkIncomeBetween(previous, milkings, prices) : null,
  };
}
