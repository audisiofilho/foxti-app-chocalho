// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';

import { buildAnimal, buildEvent, buildHistory, day } from '@/testing/herd-builders';

import { addDays } from '../civil-date';
import type { AnimalHistory } from '../herd/animal-history';
import type { HerdEvent } from '../herd/herd-event';
import { USUAL_HERD_RULES } from '../herd/herd-rules';
import { lastYieldBefore } from './last-yield';
import { findMilkDrops } from './milk-drop';
import {
  nextPending,
  progressOf,
  queueForMilking,
  recordYield,
  skipAnimal,
  startMilking,
} from './milking';
import type { Milking, MilkYield } from './milking';
import { summarizeMilking } from './milking-summary';

const today = day('2026-06-10');

const milkingCow = (id: string, tag: string, ...events: HerdEvent[]): AnimalHistory =>
  buildHistory(
    [buildEvent('calving', '2026-02-01', { animalId: id }), ...events],
    buildAnimal({ id, name: id, tag }),
  );

const tankYield = (animalId: string, deciliters: number): MilkYield => ({
  animalId,
  deciliters,
  destination: 'tank',
});

const milkingOf = (date: string, ...yields: MilkYield[]): Milking => ({
  ...startMilking(day(date), 'morning'),
  yields,
});

const queueIds = (histories: AnimalHistory[], previous: Milking | null = null) =>
  queueForMilking(histories, previous, today, USUAL_HERD_RULES).map(({ animalId }) => animalId);

describe('fila da ordenha', () => {
  it('chama só quem está dando leite, pela ordem do brinco', () => {
    const dry = milkingCow('seca', '1', buildEvent('dryOff', '2026-05-01', { animalId: 'seca' }));
    const heifer = buildHistory([], buildAnimal({ id: 'novilha', tag: '2' }));
    expect(queueIds([milkingCow('b', '20'), dry, milkingCow('a', '3'), heifer])).toEqual([
      'a',
      'b',
    ]);
  });

  it('aprende a ordem da última ordenha e põe a vaca nova depois', () => {
    const previous = milkingOf('2026-06-09', tankYield('c', 90), tankYield('a', 80));
    const herd = [milkingCow('a', '1'), milkingCow('b', '2'), milkingCow('c', '3')];
    expect(queueIds(herd, previous)).toEqual(['c', 'a', 'b']);
  });

  it('deixa por último quem não pode ir para o tanque', () => {
    const treated = milkingCow(
      'a',
      '1',
      buildEvent('treatment', '2026-06-09', { animalId: 'a', withdrawalDays: 3 }),
    );
    const queue = queueForMilking([treated, milkingCow('b', '2')], null, today, USUAL_HERD_RULES);
    expect(queue.map(({ animalId }) => animalId)).toEqual(['b', 'a']);
    expect(queue[1]?.restriction?.releasedOn).toBe('2026-06-13');
  });
});

describe('andamento da ordenha', () => {
  const queue = ['a', 'b', 'c'].map((animalId) => ({ animalId, restriction: null }));

  it('segue a fila e no fim volta para quem ficou para trás', () => {
    const started = recordYield(startMilking(today, 'morning'), tankYield('b', 100));
    expect(nextPending(queue, started, 'b')).toBe('c');
    const almost = recordYield(started, tankYield('c', 100));
    expect(nextPending(queue, almost, 'c')).toBe('a');
    expect(nextPending(queue, recordYield(almost, tankYield('a', 100)), 'a')).toBeNull();
  });

  it('corrige o valor sem mudar a ordem de entrada', () => {
    const milking = milkingOf('2026-06-10', tankYield('a', 100), tankYield('b', 90));
    const corrected = recordYield(milking, tankYield('a', 110));
    expect(corrected.yields).toEqual([tankYield('a', 110), tankYield('b', 90)]);
  });

  it('mostra o último leite da vaca no mesmo horário', () => {
    const history = [
      milkingOf('2026-06-08', tankYield('a', 118)),
      { ...milkingOf('2026-06-09', tankYield('a', 80)), turn: 'afternoon' as const },
      milkingOf('2026-06-09', tankYield('b', 90)),
      milkingOf('2026-06-10', tankYield('a', 125)),
    ];
    const now = startMilking(today, 'morning');
    expect(lastYieldBefore(now, history, 'a')).toEqual({ date: '2026-06-08', deciliters: 118 });
    expect(lastYieldBefore(now, history, 'c')).toBeNull();
  });

  it('conta a pulada como resolvida e deixa voltar nela', () => {
    const skipped = skipAnimal(startMilking(today, 'morning'), 'a');
    expect(progressOf(queue, skipped)).toEqual({ total: 3, milked: 0, skipped: 1, nextId: 'b' });
    const back = recordYield(skipped, tankYield('a', 70));
    expect(progressOf(queue, back)).toEqual({ total: 3, milked: 1, skipped: 0, nextId: 'b' });
  });
});

describe('fechamento da ordenha', () => {
  const usualDays = (animalId: string, ...values: number[]) =>
    values.map((deciliters, index) =>
      milkingOf(addDays(today, index - values.length), tankYield(animalId, deciliters)),
    );

  it('separa o tanque do descarte e compara com a manhã anterior', () => {
    const milking = milkingOf('2026-06-10', tankYield('a', 125), {
      animalId: 'b',
      deciliters: 60,
      destination: 'discard',
    });
    const yesterday = milkingOf('2026-06-09', tankYield('a', 110), tankYield('b', 40));
    const afternoon: Milking = { ...yesterday, turn: 'afternoon', yields: [tankYield('a', 10)] };
    const summary = summarizeMilking(milking, [yesterday, afternoon, milking]);
    expect(summary).toMatchObject({ tank: 125, discard: 60, milkedCount: 2 });
    expect(summary.comparison).toEqual({ previousDate: '2026-06-09', difference: -25 });
  });

  it('não compara a primeira ordenha com nada', () => {
    expect(summarizeMilking(milkingOf('2026-06-10', tankYield('a', 1)), []).comparison).toBeNull();
  });

  it('aponta a vaca que caiu bem abaixo da média dela', () => {
    const milking = milkingOf('2026-06-10', tankYield('a', 90));
    expect(findMilkDrops(milking, usualDays('a', 120, 124, 122, 118, 126))).toEqual([
      { animalId: 'a', deciliters: 90, usualDeciliters: 122 },
    ]);
  });

  it('não se assusta com queda pequena, nem em vaca que dá pouco', () => {
    const smallDrop = milkingOf('2026-06-10', tankYield('a', 105));
    expect(findMilkDrops(smallDrop, usualDays('a', 120, 120, 120))).toEqual([]);
    const lowCow = milkingOf('2026-06-10', tankYield('a', 28));
    expect(findMilkDrops(lowCow, usualDays('a', 40, 40, 40))).toEqual([]);
  });

  it('espera três ordenhas antes de dizer que caiu', () => {
    const milking = milkingOf('2026-06-10', tankYield('a', 50));
    expect(findMilkDrops(milking, usualDays('a', 120, 120))).toEqual([]);
  });
});
