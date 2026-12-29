// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';

import { day } from '@/testing/herd-builders';

import type { Milking } from '../milk/milking';
import { monthIncomeUntil } from './month-income';

const tenLitersOn = (date: string): Milking => ({
  date: day(date),
  turn: 'morning',
  yields: [{ animalId: 'mimosa', deciliters: 100, destination: 'tank' }],
  skippedIds: [],
});

const prices = [{ since: day('2026-01-01'), centsPerLiter: 200 }];

describe('renda do mês', () => {
  it('vai até ontem e compara com os mesmos dias do mês anterior', () => {
    const milkings = ['2026-05-01', '2026-05-09', '2026-05-20', '2026-06-01', '2026-06-10'];
    expect(monthIncomeUntil(day('2026-06-10'), milkings.map(tenLitersOn), prices)).toEqual({
      month: '2026-06',
      through: '2026-06-09',
      cents: 2000,
      tankDeciliters: 100,
      previousCents: 4000,
    });
  });

  it('no dia 1º mostra o mês que acabou de fechar', () => {
    const income = monthIncomeUntil(day('2026-06-01'), [tenLitersOn('2026-05-31')], prices);
    expect(income).toMatchObject({ month: '2026-05', cents: 2000, previousCents: null });
  });
});
