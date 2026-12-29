// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';

import { buildAnimal, buildEvent, buildHistory, day } from '@/testing/herd-builders';

import type { AnimalHistory } from '../herd/animal-history';
import type { HerdEvent } from '../herd/herd-event';
import { USUAL_HERD_RULES } from '../herd/herd-rules';
import { buildHerdWheel, yearFractionOf } from './herd-wheel';

const today = day('2026-06-10');

const cow = (id: string, ...events: HerdEvent[]) => buildHistory(events, buildAnimal({ id }));
const wheelOf = (...histories: AnimalHistory[]) =>
  buildHerdWheel(histories, today, USUAL_HERD_RULES);
const countIn = (wheel: ReturnType<typeof wheelOf>, month: string) =>
  wheel.months.find((candidate) => candidate.month === month)?.milkingCount;

const pregnantCow = (id: string) =>
  cow(
    id,
    buildEvent('calving', '2025-12-01'),
    buildEvent('insemination', '2026-02-01'),
    buildEvent('pregnancyCheck', '2026-04-02'),
  );

describe('roda do rebanho', () => {
  it('põe cada dia no seu lugar do ano', () => {
    expect(yearFractionOf(day('2026-01-01'))).toBe(0);
    expect(yearFractionOf(day('2026-07-02'))).toBeCloseTo(0.5, 2);
    expect(yearFractionOf(day('2028-12-31'))).toBeCloseTo(365 / 366, 5);
  });

  it('marca o parto previsto e diz se o toque já confirmou', () => {
    const covered = cow(
      'coberta',
      buildEvent('calving', '2026-01-01'),
      buildEvent('mating', '2026-05-01'),
    );
    const { calvings } = wheelOf(covered, pregnantCow('prenhe'));
    expect(calvings).toMatchObject([
      { animalId: 'prenhe', on: '2026-11-13', isConfirmed: true },
      { animalId: 'coberta', on: '2027-02-10', isConfirmed: false },
    ]);
    expect(calvings[1]?.yearFraction).toBeCloseTo(40 / 365, 5);
  });

  it('segura no ponteiro de hoje o parto que passou do dia', () => {
    const late = cow('atrasada', buildEvent('mating', '2025-08-20'));
    const { calvings, todayFraction } = wheelOf(late);
    expect(calvings[0]?.on).toBe('2026-06-01');
    expect(calvings[0]?.yearFraction).toBe(todayFraction);
  });

  it('deixa no centro as fêmeas sem parto previsto e esquece os machos', () => {
    const bull = buildHistory([], buildAnimal({ id: 'touro', sex: 'male' }));
    const empty = cow('vazia', buildEvent('calving', '2026-02-01'));
    expect(wheelOf(empty, bull).withoutCalving).toEqual([{ animalId: 'vazia', stage: 'open' }]);
  });

  it('tira a vaca da conta do leite na secagem e devolve no parto', () => {
    const wheel = wheelOf(pregnantCow('prenhe'));
    expect(wheel.months).toHaveLength(12);
    expect(countIn(wheel, '2026-08')).toBe(1);
    expect(countIn(wheel, '2026-09')).toBe(0);
    expect(countIn(wheel, '2026-12')).toBe(1);
  });

  it('conta com a novilha a partir da primeira cria', () => {
    const heifer = cow('novilha', buildEvent('mating', '2026-01-01'));
    const wheel = wheelOf(heifer);
    expect(countIn(wheel, '2026-09')).toBe(0);
    expect(countIn(wheel, '2026-11')).toBe(1);
  });

  it('não conta com a mesma lactação para sempre: quem parir também vai secar', () => {
    const due = cow('perto', buildEvent('mating', '2025-09-05'));
    const wheel = wheelOf(due);
    expect(countIn(wheel, '2026-07')).toBe(1);
    expect(countIn(wheel, '2027-04')).toBe(1);
    expect(countIn(wheel, '2027-05')).toBe(0);
  });

  it('avisa o primeiro mês em que o leite vai faltar', () => {
    const open = cow('vazia', buildEvent('calving', '2026-05-01'));
    const { milkingToday, shortage } = wheelOf(pregnantCow('a'), pregnantCow('b'), open);
    expect(milkingToday).toBe(3);
    expect(shortage).toEqual({ month: '2026-09', milkingCount: 1 });
  });

  it('não avisa falta quando os partos cobrem o ano', () => {
    const open = cow('vazia', buildEvent('calving', '2026-05-01'));
    expect(wheelOf(open).shortage?.month).toBe('2027-03');
    expect(wheelOf(cow('novilha')).shortage).toBeNull();
  });
});
