// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';

import { day } from '@/testing/herd-builders';

import { monthOf } from '../civil-date';
import type { Milking, MilkYield } from '../milk/milking';
import {
  animalDays,
  averagePerCow,
  dailyMilk,
  milkIncomeOf,
  priceOn,
  rankCows,
  withPrice,
} from './daily-milk';

const milking = (date: string, turn: Milking['turn'], ...yields: MilkYield[]): Milking => ({
  date: day(date),
  turn,
  yields,
  skippedIds: [],
});

const tank = (animalId: string, deciliters: number): MilkYield => ({
  animalId,
  deciliters,
  destination: 'tank',
});

const discard = (animalId: string, deciliters: number): MilkYield => ({
  animalId,
  deciliters,
  destination: 'discard',
});

const milkings = [
  milking('2026-06-01', 'morning', tank('a', 120), tank('b', 80)),
  milking('2026-06-01', 'afternoon', tank('a', 80), discard('b', 40)),
  milking('2026-06-02', 'morning', tank('a', 100)),
];

describe('leite por dia', () => {
  it('soma as ordenhas do dia e separa o descarte', () => {
    const [first, second, empty] = dailyMilk(milkings, [
      day('2026-06-01'),
      day('2026-06-02'),
      day('2026-06-03'),
    ]);
    expect(first).toEqual({ date: '2026-06-01', tank: 280, discard: 40, milkedCount: 2 });
    expect(second?.tank).toBe(100);
    expect(empty?.milkedCount).toBe(0);
  });

  it('calcula a média por vaca com o leite todo, inclusive o descartado', () => {
    const [first, empty] = dailyMilk(milkings, [day('2026-06-01'), day('2026-06-03')]);
    expect(first && averagePerCow(first)).toBe(160);
    expect(empty && averagePerCow(empty)).toBeNull();
  });

  it('junta a manhã e a tarde de cada vaca', () => {
    expect(animalDays(milkings, 'a')).toEqual([
      { date: '2026-06-01', deciliters: 200 },
      { date: '2026-06-02', deciliters: 100 },
    ]);
  });

  it('põe na frente quem dá mais por dia', () => {
    expect(rankCows(milkings)).toEqual([
      { animalId: 'a', decilitersPerDay: 150 },
      { animalId: 'b', decilitersPerDay: 120 },
    ]);
  });
});

describe('renda do leite', () => {
  const prices = [
    { since: day('2026-06-02'), centsPerLiter: 250 },
    { since: day('2026-05-01'), centsPerLiter: 200 },
  ];

  it('paga só o leite do tanque, pelo preço de cada dia', () => {
    expect(milkIncomeOf(monthOf(day('2026-06-10')), milkings, prices)).toBe(28 * 200 + 10 * 250);
    expect(milkIncomeOf(monthOf(day('2026-07-01')), milkings, prices)).toBe(0);
  });

  it('usa o preço mais antigo para os dias de antes dele', () => {
    expect(priceOn(day('2026-04-01'), prices)).toBe(200);
    expect(priceOn(day('2026-04-01'), [])).toBe(0);
  });

  it('troca o preço do mesmo dia em vez de guardar dois', () => {
    const updated = withPrice(prices, { since: day('2026-06-02'), centsPerLiter: 260 });
    expect(updated).toHaveLength(2);
    expect(priceOn(day('2026-06-03'), updated)).toBe(260);
  });
});
