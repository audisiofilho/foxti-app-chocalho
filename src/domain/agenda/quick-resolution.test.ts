// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';

import { buildAnimal, buildEvent, buildHistory, day } from '@/testing/herd-builders';

import type { HerdEvent } from '../herd/herd-event';
import { USUAL_HERD_RULES } from '../herd/herd-rules';
import { planTasks } from './agenda';
import { quickResolution } from './quick-resolution';
import type { TaskKind } from './task';
import { groupTasks } from './task-group';

const today = day('2026-06-10');

const resolve = (kind: TaskKind, events: HerdEvent[]) => {
  const history = buildHistory(events);
  const tasks = planTasks([history], [], today, USUAL_HERD_RULES);
  const task = tasks.find((candidate) => candidate.kind === kind);
  if (!task) throw new Error(`O aviso ${kind} não apareceu.`);
  return quickResolution(task, history, { today, period: 'afternoon' }, 'novo');
};

describe('resolver o aviso com um toque', () => {
  it('anota a secagem de hoje e cala o aviso', () => {
    const events = [buildEvent('calving', '2025-08-01'), buildEvent('mating', '2025-10-20')];
    const event = resolve('dryOff', events);
    expect(event).toEqual({ id: 'novo', animalId: 'mimosa', date: today, type: 'dryOff' });
    const after = buildHistory([...events, ...(event ? [event] : [])]);
    const kinds = planTasks([after], [], today, USUAL_HERD_RULES).map(({ kind }) => kind);
    expect(kinds).not.toContain('dryOff');
  });

  it('anota o cio no período em que foi visto', () => {
    const events = [buildEvent('calving', '2026-01-01'), buildEvent('mating', '2026-05-20')];
    expect(resolve('watchHeat', events)).toMatchObject({ type: 'heat', period: 'afternoon' });
  });

  it('marca a próxima dose com o mesmo intervalo da anterior', () => {
    const dose = buildEvent('vaccination', '2025-06-10', { nextDoseOn: day('2026-06-10') });
    expect(resolve('booster', [dose])).toMatchObject({ name: 'Raiva', nextDoseOn: '2027-06-10' });
  });

  it('não inventa resposta para parto e toque', () => {
    const events = [buildEvent('mating', '2025-08-29')];
    expect(resolve('calving', events)).toBeNull();
    expect(resolve('pregnancyCheck', events)).toBeNull();
  });
});

describe('avisos iguais', () => {
  it('junta a vacina do rebanho em um aviso e deixa o resto separado', () => {
    const histories = ['a', 'b', 'c'].map((animalId) =>
      buildHistory(
        [
          buildEvent('vaccination', '2025-06-10', { animalId, nextDoseOn: today }),
          buildEvent('mating', '2026-04-01', { animalId }),
        ],
        buildAnimal({ id: animalId }),
      ),
    );
    const groups = groupTasks(planTasks(histories, [], today, USUAL_HERD_RULES));
    const boosters = groups.filter(({ first }) => first.kind === 'booster');
    expect(boosters).toHaveLength(1);
    expect(boosters[0]?.tasks).toHaveLength(3);
    expect(groups.filter(({ first }) => first.kind === 'pregnancyCheck')).toHaveLength(3);
  });
});
