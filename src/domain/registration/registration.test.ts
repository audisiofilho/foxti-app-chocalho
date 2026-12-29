// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';

import { buildAnimal, buildEvent, buildHistory, day } from '@/testing/herd-builders';

import { planTasks } from '../agenda/agenda';
import { readCycle } from '../cycle/cycle';
import type { AnimalHistory } from '../herd/animal-history';
import type { HerdEvent, HerdEventType } from '../herd/herd-event';
import { USUAL_HERD_RULES } from '../herd/herd-rules';
import { animalsFor } from './eligibility';
import { findRegistrationIssue } from './registration-issue';
import { eventsFromStartingPoint } from './starting-point';
import type { StartingPoint } from './starting-point';

const today = day('2026-06-10');

const issueOf = (event: HerdEvent, history: AnimalHistory) =>
  findRegistrationIssue(event, history, today, USUAL_HERD_RULES);

describe('com quem aconteceu', () => {
  const inHerd = (id: string, ...events: HerdEvent[]) =>
    buildHistory(events, buildAnimal({ id, name: id }));
  const toDryOff = inHerd(
    'secar',
    buildEvent('calving', '2025-06-01', { animalId: 'secar' }),
    buildEvent('mating', '2025-10-20', { animalId: 'secar' }),
  );
  const milking = inHerd('leite', buildEvent('calving', '2026-04-01', { animalId: 'leite' }));
  const heifer = inHerd('novilha');
  const calf = buildHistory([], buildAnimal({ id: 'bezerra', bornOn: day('2026-05-01') }));
  const sold = inHerd('vendida', buildEvent('sale', '2026-05-01', { animalId: 'vendida' }));
  const herd = [heifer, milking, calf, toDryOff, sold];
  const tasks = planTasks(herd, [], today, USUAL_HERD_RULES);
  const choicesFor = (type: HerdEventType) => {
    const { likely, others } = animalsFor(type, herd, tasks, today, USUAL_HERD_RULES);
    const idsOf = (histories: AnimalHistory[]) => histories.map(({ animal }) => animal.id);
    return { likely: idsOf(likely), others: idsOf(others) };
  };

  it('oferece primeiro quem está na hora e só quem pode', () => {
    expect(choicesFor('dryOff')).toEqual({ likely: ['secar'], others: ['leite'] });
    expect(choicesFor('weaning')).toEqual({ likely: [], others: ['bezerra'] });
    expect(choicesFor('calving').others).toEqual(['novilha', 'leite', 'secar']);
  });

  it('não oferece animal que já saiu do rebanho', () => {
    const { likely, others } = choicesFor('treatment');
    expect([...likely, ...others]).not.toContain('vendida');
    expect(others).toHaveLength(4);
  });
});

describe('conferência do registro', () => {
  const calving = buildEvent('calving', '2026-02-01');

  it('recusa data que ainda não chegou ou de antes do nascimento', () => {
    expect(issueOf(buildEvent('heat', '2026-06-11'), buildHistory([]))).toEqual({
      code: 'future',
      severity: 'impossible',
    });
    expect(issueOf(buildEvent('vaccination', '2019-12-31'), buildHistory([]))?.code).toBe(
      'beforeBirth',
    );
  });

  it('recusa secar quem já está seca e anotar em quem foi vendida', () => {
    const dry = buildHistory([calving, buildEvent('dryOff', '2026-05-01')]);
    expect(issueOf(buildEvent('dryOff', '2026-06-01'), dry)?.code).toBe('notMilking');
    const sold = buildHistory([calving, buildEvent('sale', '2026-05-01')]);
    expect(issueOf(buildEvent('heat', '2026-06-01'), sold)?.code).toBe('leftHerd');
    expect(issueOf(buildEvent('heat', '2026-04-20'), sold)).toBeNull();
  });

  it('pede para confirmar parto cedo demais', () => {
    const history = buildHistory([calving]);
    expect(issueOf(buildEvent('calving', '2026-06-01'), history)).toEqual({
      code: 'calvingTooSoon',
      severity: 'unusual',
    });
    const covered = buildHistory([buildEvent('mating', '2026-01-01')]);
    expect(issueOf(buildEvent('calving', '2026-06-01'), covered)?.code).toBe('calvingTooSoon');
  });

  it('pede para confirmar cobertura no descanso, na prenhez ou em bezerra', () => {
    const resting = buildHistory([buildEvent('calving', '2026-05-20')]);
    expect(issueOf(buildEvent('mating', '2026-06-01'), resting)?.code).toBe('stillResting');
    const pregnant = buildHistory([
      buildEvent('mating', '2026-01-01'),
      buildEvent('pregnancyCheck', '2026-03-05'),
    ]);
    expect(issueOf(buildEvent('mating', '2026-06-01'), pregnant)?.code).toBe('alreadyPregnant');
    const calf = buildHistory([], buildAnimal({ bornOn: day('2025-12-01') }));
    expect(issueOf(buildEvent('heat', '2026-06-01'), calf)?.code).toBe('tooYoungToBreed');
  });

  it('pede para confirmar brucelose fora dos 3 aos 8 meses', () => {
    const vaccine = (date: string) =>
      buildEvent('vaccination', date, { vaccine: 'brucellosis', name: 'Brucelose' });
    const calf = buildHistory([], buildAnimal({ bornOn: day('2025-10-10') }));
    expect(issueOf(vaccine('2026-01-09'), calf)?.code).toBe('outsideBrucellosisAge');
    expect(issueOf(vaccine('2026-01-10'), calf)).toBeNull();
    expect(issueOf(vaccine('2026-06-10'), calf)?.code).toBe('outsideBrucellosisAge');
  });

  it('não acusa o próprio registro quando ele está sendo corrigido', () => {
    const history = buildHistory([calving, buildEvent('dryOff', '2026-06-01')]);
    const corrected = { ...buildEvent('dryOff', '2026-06-01'), date: day('2026-05-28') };
    expect(issueOf(corrected, history)).toBeNull();
  });
});

describe('vaca que já existia antes do caderno', () => {
  const statusOf = (startingPoint: StartingPoint) => {
    let sequence = 0;
    const animal = buildAnimal();
    const events = eventsFromStartingPoint(animal, startingPoint, today, USUAL_HERD_RULES, () =>
      String(++sequence),
    );
    return readCycle(buildHistory(events, animal), today, USUAL_HERD_RULES);
  };

  it('entra em leite, com o parto e a prenhez que o produtor contou', () => {
    const status = statusOf({
      kind: 'milking',
      lastCalvingOn: day('2026-01-15'),
      expectedCalvingOn: day('2027-01-20'),
    });
    expect(status).toMatchObject({
      stage: 'pregnant',
      milkingSince: '2026-01-15',
      reproduction: { calvingOn: '2027-01-20' },
    });
  });

  it('entra seca mesmo quando a secagem prevista ainda não chegou', () => {
    const status = statusOf({
      kind: 'dry',
      lastCalvingOn: day('2025-08-01'),
      expectedCalvingOn: day('2026-09-15'),
    });
    expect(status).toMatchObject({ stage: 'dry', reproduction: { calvingOn: '2026-09-15' } });
  });

  it('entra como novilha vazia quando nada aconteceu', () => {
    expect(statusOf({ kind: 'neverCalved', expectedCalvingOn: null }).stage).toBe('heifer');
  });
});
