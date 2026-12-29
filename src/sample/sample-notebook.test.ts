// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';

import { organizeAgenda, planTasks } from '@/domain/agenda/agenda';
import { addMonths } from '@/domain/civil-date';
import { isInHerd, isMilking, readCycle } from '@/domain/cycle/cycle';
import { historiesOf } from '@/domain/herd/animal-history';
import { USUAL_HERD_RULES } from '@/domain/herd/herd-rules';
import { findMilkDrops } from '@/domain/milk/milk-drop';
import { queueForMilking } from '@/domain/milk/milking';
import { buildHerdWheel } from '@/domain/wheel/herd-wheel';
import { findRegistrationIssue } from '@/domain/registration/registration-issue';
import { day } from '@/testing/herd-builders';

import { createSampleNotebook } from './sample-notebook';

const today = day('2026-12-29');
const notebook = createSampleNotebook(today, 'morning');
const histories = historiesOf(notebook.animals, notebook.events);
const activeHistories = histories.filter((history) =>
  isInHerd(readCycle(history, today, USUAL_HERD_RULES)),
);

describe('rebanho de exemplo', () => {
  it('tem 22 animais do rebanho, 14 em leite', () => {
    const females = activeHistories.filter(({ animal }) => animal.sex === 'female');
    expect(females.length).toBeGreaterThanOrEqual(22);
    expect(
      activeHistories.filter((history) => isMilking(readCycle(history, today, USUAL_HERD_RULES))),
    ).toHaveLength(14);
  });

  it('conta uma história possível: nenhum registro estranho', () => {
    const issues = histories.flatMap((history) =>
      history.events.flatMap((event) => {
        const issue = findRegistrationIssue(event, history, today, USUAL_HERD_RULES);
        return issue ? [`${event.id}: ${issue.code}`] : [];
      }),
    );
    expect(issues).toEqual([]);
  });

  it('abre com avisos atrasados, de hoje e dos próximos dias, em qualquer época do ano', () => {
    const everyMonth = Array.from({ length: 12 }, (_, index) => addMonths(today, index));
    for (const start of everyMonth) {
      const { animals, events } = createSampleNotebook(start, 'morning');
      const tasks = planTasks(historiesOf(animals, events), [], start, USUAL_HERD_RULES);
      const agenda = organizeAgenda(tasks, start);
      expect(agenda.overdue.map(({ kind }) => kind)).toEqual(
        expect.arrayContaining(['dryOff', 'calving']),
      );
      expect(new Set(agenda.today.map(({ kind }) => kind)).size).toBeGreaterThanOrEqual(5);
      expect(agenda.upcoming.length).toBeGreaterThan(0);
    }
  });

  it('mostra na roda que as vazias de hoje vão fazer falta', () => {
    const { milkingToday, shortage } = buildHerdWheel(activeHistories, today, USUAL_HERD_RULES);
    expect(shortage?.milkingCount).toBeLessThan(milkingToday);
  });

  it('para no meio da ordenha, com uma queda de leite para mostrar no fim', () => {
    const milking = notebook.milkings.at(-1);
    expect(milking).toMatchObject({ date: today, turn: 'morning' });
    expect(milking?.yields).toHaveLength(9);
    const drops = milking ? findMilkDrops(milking, notebook.milkings) : [];
    expect(drops.map(({ animalId }) => animalId)).toEqual(['estrela']);
  });

  it('deixa a tratada e a recém-parida para o fim da fila', () => {
    const queue = queueForMilking(activeHistories, null, today, USUAL_HERD_RULES);
    expect(
      queue
        .slice(-2)
        .map(({ animalId }) => animalId)
        .sort(),
    ).toEqual(['boneca', 'jurema']);
  });

  it('é sempre o mesmo no mesmo dia', () => {
    expect(createSampleNotebook(today, 'morning')).toEqual(notebook);
  });
});
