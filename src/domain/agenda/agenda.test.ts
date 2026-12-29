// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';

import { buildAnimal, buildEvent, buildHistory, day } from '@/testing/herd-builders';

import type { AnimalHistory } from '../herd/animal-history';
import type { HerdEvent } from '../herd/herd-event';
import { USUAL_HERD_RULES } from '../herd/herd-rules';
import { organizeAgenda, planTasks } from './agenda';
import type { Task, TaskDecision, TaskKind } from './task';

const tasksOn = (history: AnimalHistory, today: string, decisions: TaskDecision[] = []) =>
  planTasks([history], decisions, day(today), USUAL_HERD_RULES);

const findTask = (tasks: Task[], kind: TaskKind) => tasks.find((task) => task.kind === kind);

const agendaOn = (history: AnimalHistory, today: string, decisions: TaskDecision[] = []) => {
  const {
    overdue,
    today: now,
    upcoming,
  } = organizeAgenda(tasksOn(history, today, decisions), day(today));
  const kindsOf = (tasks: Task[]) => tasks.map((task) => task.kind);
  return { overdue: kindsOf(overdue), today: kindsOf(now), upcoming: kindsOf(upcoming) };
};

const calved = buildEvent('calving', '2025-12-01');
const covered: HerdEvent[] = [calved, buildEvent('insemination', '2026-03-01')];
const pregnant: HerdEvent[] = [...covered, buildEvent('pregnancyCheck', '2026-05-01')];

describe('avisos do parto até a próxima cria', () => {
  it('pede para observar o cio de 19 a 23 dias depois da cobertura', () => {
    const history = buildHistory(covered);
    expect(findTask(tasksOn(history, '2026-03-02'), 'watchHeat')).toMatchObject({
      startsOn: '2026-03-20',
      dueOn: '2026-03-24',
    });
    expect(agendaOn(history, '2026-03-20').today).toEqual(['watchHeat']);
    expect(agendaOn(history, '2026-03-24').today).toEqual(['watchHeat']);
  });

  it('deixa de pedir o cio quando a janela passa, em vez de cobrar atraso', () => {
    expect(agendaOn(buildHistory(covered), '2026-03-25')).toEqual({
      overdue: [],
      today: [],
      upcoming: [],
    });
  });

  it('pede o toque 60 dias depois da cobertura e só atrasa depois de duas semanas', () => {
    const history = buildHistory(covered);
    expect(agendaOn(history, '2026-04-29').upcoming).toEqual(['pregnancyCheck']);
    expect(agendaOn(history, '2026-04-30').today).toEqual(['pregnancyCheck']);
    expect(agendaOn(history, '2026-05-14').today).toEqual(['pregnancyCheck']);
    expect(agendaOn(history, '2026-05-15').overdue).toEqual(['pregnancyCheck']);
  });

  it('marca a secagem 60 dias antes do parto previsto', () => {
    const tasks = tasksOn(buildHistory(pregnant), '2026-05-02');
    expect(findTask(tasks, 'calving')?.dueOn).toBe('2026-12-11');
    expect(findTask(tasks, 'dryOff')?.dueOn).toBe('2026-10-12');
  });

  it('avisa secagem e parto mesmo de quem não fez o toque', () => {
    const tasks = tasksOn(buildHistory(covered), '2026-10-01');
    expect(findTask(tasks, 'dryOff')?.dueOn).toBe('2026-10-12');
    expect(findTask(tasks, 'calving')?.dueOn).toBe('2026-12-11');
  });

  it('para de pedir a secagem quando a vaca seca', () => {
    const dried = buildHistory([...pregnant, buildEvent('dryOff', '2026-10-12')]);
    expect(findTask(tasksOn(dried, '2026-10-13'), 'dryOff')).toBeUndefined();
    expect(findTask(tasksOn(dried, '2026-10-13'), 'calving')).toBeDefined();
  });

  it('cobra o parto que passou do dia', () => {
    const history = buildHistory([...pregnant, buildEvent('dryOff', '2026-10-12')]);
    expect(agendaOn(history, '2026-12-11').today).toEqual(['calving']);
    expect(agendaOn(history, '2026-12-14').overdue).toEqual(['calving']);
  });

  it('pede novo toque da prenhe que deu cio', () => {
    const history = buildHistory([...pregnant, buildEvent('heat', '2026-05-20')]);
    expect(findTask(tasksOn(history, '2026-05-20'), 'recheckPregnancy')?.dueOn).toBe('2026-05-27');
  });

  it('avisa que já pode cobrir quando acaba o descanso do parto', () => {
    const history = buildHistory([calved]);
    expect(agendaOn(history, '2026-01-14').upcoming).toEqual(['readyToBreed']);
    expect(agendaOn(history, '2026-01-15').today).toEqual(['readyToBreed']);
    expect(agendaOn(history, '2026-02-05').today).toEqual([]);
  });
});

describe('avisos do cio', () => {
  it('manda inseminar na mesma tarde quando o cio foi visto de manhã', () => {
    const history = buildHistory([calved, buildEvent('heat', '2026-02-10')]);
    expect(findTask(tasksOn(history, '2026-02-10'), 'breed')?.dueOn).toBe('2026-02-10');
  });

  it('manda inseminar na manhã seguinte quando o cio foi visto à tarde', () => {
    const history = buildHistory([
      calved,
      buildEvent('heat', '2026-02-10', { period: 'afternoon' }),
    ]);
    expect(findTask(tasksOn(history, '2026-02-10'), 'breed')?.dueOn).toBe('2026-02-11');
  });

  it('não manda inseminar quem ainda descansa do parto', () => {
    const history = buildHistory([calved, buildEvent('heat', '2026-01-05')]);
    expect(findTask(tasksOn(history, '2026-01-05'), 'breed')).toBeUndefined();
  });

  it('prevê os próximos cios a partir do último visto, por três ciclos', () => {
    const history = buildHistory([calved, buildEvent('heat', '2026-02-10')]);
    const expectedStart = (today: string) =>
      findTask(tasksOn(history, today), 'watchHeat')?.startsOn;
    expect(expectedStart('2026-02-11')).toBe('2026-03-01');
    expect(expectedStart('2026-03-06')).toBe('2026-03-22');
    expect(expectedStart('2026-04-10')).toBe('2026-04-12');
    expect(expectedStart('2026-04-20')).toBeUndefined();
  });
});

describe('avisos do leite', () => {
  it('avisa no dia em que o leite volta para o tanque', () => {
    const history = buildHistory([
      calved,
      buildEvent('treatment', '2026-06-01', { withdrawalDays: 4 }),
    ]);
    expect(findTask(tasksOn(history, '2026-06-02'), 'milkReleased')?.dueOn).toBe('2026-06-06');
  });

  it('espera a carência do remédio da secagem que passa do parto', () => {
    const history = buildHistory([
      ...pregnant,
      buildEvent('dryOff', '2026-10-12'),
      buildEvent('treatment', '2026-10-12', { withdrawalDays: 70 }),
      buildEvent('calving', '2026-12-08'),
    ]);
    expect(findTask(tasksOn(history, '2026-12-09'), 'milkReleased')?.dueOn).toBe('2026-12-22');
  });
});

describe('avisos das crias e das vacinas', () => {
  const garoa = buildAnimal({ id: 'garoa', name: 'Garoa', bornOn: day('2026-01-10') });
  const ofGaroa = (...events: HerdEvent[]) => buildHistory(events, garoa);

  it('pede a vacina de brucelose de 3 a 8 meses e cobra depois disso', () => {
    const tasks = tasksOn(ofGaroa(), '2026-02-01');
    expect(findTask(tasks, 'brucellosisVaccine')).toMatchObject({
      startsOn: '2026-04-10',
      dueOn: '2026-09-10',
    });
    expect(agendaOn(ofGaroa(), '2026-09-11').overdue).toContain('brucellosisVaccine');
  });

  it('não pede a vacina de macho, de vacinada nem de adulta', () => {
    const vaccinated = ofGaroa(
      buildEvent('vaccination', '2026-05-01', { animalId: 'garoa', vaccine: 'brucellosis' }),
    );
    const male = buildHistory([], buildAnimal({ sex: 'male', bornOn: day('2026-01-10') }));
    const kinds = [
      ...tasksOn(vaccinated, '2026-05-02'),
      ...tasksOn(male, '2026-05-02'),
      ...tasksOn(buildHistory([]), '2026-05-02'),
    ].map((task) => task.kind);
    expect(kinds).not.toContain('brucellosisVaccine');
  });

  it('lembra a próxima dose até ela ser anotada', () => {
    const first = buildEvent('vaccination', '2026-05-01', { nextDoseOn: day('2026-06-01') });
    const second = buildEvent('vaccination', '2026-06-01');
    expect(findTask(tasksOn(buildHistory([first]), '2026-05-20'), 'booster')?.dueOn).toBe(
      '2026-06-01',
    );
    expect(
      findTask(tasksOn(buildHistory([first, second]), '2026-06-02'), 'booster'),
    ).toBeUndefined();
  });

  it('pede a desmama aos 60 dias, uma vez só', () => {
    const weaned = ofGaroa(buildEvent('weaning', '2026-03-11', { animalId: 'garoa' }));
    expect(findTask(tasksOn(ofGaroa(), '2026-02-01'), 'weaning')?.startsOn).toBe('2026-03-11');
    expect(findTask(tasksOn(weaned, '2026-03-12'), 'weaning')).toBeUndefined();
  });
});

describe('ordem dos avisos de hoje', () => {
  it('põe a inseminação na frente do que pode esperar', () => {
    const calf = buildHistory([], buildAnimal({ id: 'garoa', bornOn: day('2025-10-01') }));
    const inHeat = buildHistory([calved, buildEvent('heat', '2026-02-10')]);
    const tasks = planTasks([calf, inHeat], [], day('2026-02-10'), USUAL_HERD_RULES);
    const { today } = organizeAgenda(tasks, day('2026-02-10'));
    expect(today.map(({ kind }) => kind)).toEqual(['breed', 'brucellosisVaccine']);
  });
});

describe('decisões do produtor', () => {
  const history = buildHistory(pregnant);
  const dryOffId = findTask(tasksOn(history, '2026-10-12'), 'dryOff')?.id ?? '';

  it('esconde o aviso adiado até o novo dia', () => {
    const decisions = [{ taskId: dryOffId, postponedTo: day('2026-10-15') }];
    expect(agendaOn(history, '2026-10-13', decisions)).toEqual({
      overdue: [],
      today: [],
      upcoming: ['dryOff'],
    });
    expect(agendaOn(history, '2026-10-15', decisions).today).toEqual(['dryOff']);
    expect(agendaOn(history, '2026-10-16', decisions).overdue).toEqual(['dryOff']);
  });

  it('não volta a avisar o que foi dispensado', () => {
    const decisions = [{ taskId: dryOffId, postponedTo: null }];
    expect(agendaOn(history, '2026-10-20', decisions).overdue).toEqual([]);
  });

  it('refaz o aviso quando a data da cobertura é corrigida', () => {
    const corrected = buildHistory([
      calved,
      buildEvent('insemination', '2026-03-10'),
      buildEvent('pregnancyCheck', '2026-05-01'),
    ]);
    const decisions = [{ taskId: dryOffId, postponedTo: null }];
    expect(findTask(tasksOn(corrected, '2026-05-02', decisions), 'dryOff')?.dueOn).toBe(
      '2026-10-21',
    );
  });

  it('cala os avisos de quem saiu do rebanho', () => {
    const sold = buildHistory([...pregnant, buildEvent('sale', '2026-06-01')]);
    expect(tasksOn(sold, '2026-06-02')).toEqual([]);
  });
});
