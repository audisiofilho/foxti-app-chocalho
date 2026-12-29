// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';

import { buildAnimal, buildEvent, buildHistory, day } from '@/testing/herd-builders';

import { USUAL_HERD_RULES } from '../herd/herd-rules';
import type { AnimalHistory } from '../herd/animal-history';
import { isInHerd, isMilking, readCycle } from './cycle';

const readOn = (history: AnimalHistory, today: string) =>
  readCycle(history, day(today), USUAL_HERD_RULES);

describe('ciclo da vaca', () => {
  it('começa a dar leite no dia em que pare e descansa 45 dias', () => {
    const history = buildHistory([buildEvent('calving', '2026-03-01')]);
    const fresh = readOn(history, '2026-04-14');
    expect(fresh.stage).toBe('fresh');
    expect(fresh.milkingSince).toBe('2026-03-01');
    expect(fresh.restsUntil).toBe('2026-04-15');
    expect(readOn(history, '2026-04-15').stage).toBe('open');
  });

  it('prevê o parto somando a gestação da raça ao dia da cobertura', () => {
    const covered = [buildEvent('calving', '2025-12-01'), buildEvent('mating', '2026-03-01')];
    const jersey = readOn(buildHistory(covered, buildAnimal({ breed: 'jersey' })), '2026-04-01');
    const gir = readOn(buildHistory(covered, buildAnimal({ breed: 'gir' })), '2026-04-01');
    expect(jersey.reproduction).toMatchObject({ kind: 'bred', calvingOn: '2026-12-05' });
    expect(gir.reproduction).toMatchObject({ kind: 'bred', calvingOn: '2026-12-13' });
  });

  it('conta a gestação pela última cobertura quando a vaca é coberta de novo', () => {
    const history = buildHistory([
      buildEvent('calving', '2025-12-01'),
      buildEvent('insemination', '2026-03-01'),
      buildEvent('insemination', '2026-03-22'),
      buildEvent('pregnancyCheck', '2026-05-22'),
    ]);
    expect(readOn(history, '2026-06-01')).toMatchObject({
      stage: 'pregnant',
      reproduction: { bredOn: '2026-03-22', calvingOn: '2027-01-01' },
    });
  });

  it('volta para vazia quando dá cio depois da cobertura', () => {
    const history = buildHistory([
      buildEvent('calving', '2025-12-01'),
      buildEvent('insemination', '2026-03-01'),
      buildEvent('heat', '2026-03-22'),
    ]);
    expect(readOn(history, '2026-03-21').stage).toBe('bred');
    expect(readOn(history, '2026-03-22').stage).toBe('open');
  });

  it('não deixa o cio do mesmo dia apagar a inseminação', () => {
    const history = buildHistory([
      buildEvent('calving', '2025-12-01'),
      buildEvent('insemination', '2026-03-01'),
      buildEvent('heat', '2026-03-01'),
    ]);
    expect(readOn(history, '2026-03-02').stage).toBe('bred');
  });

  it('mantém a prenhe que deu cio como prenhe, mas em dúvida até novo toque', () => {
    const events = [
      buildEvent('calving', '2025-12-01'),
      buildEvent('insemination', '2026-03-01'),
      buildEvent('pregnancyCheck', '2026-05-01'),
      buildEvent('heat', '2026-05-20'),
    ];
    expect(readOn(buildHistory(events), '2026-05-21')).toMatchObject({
      stage: 'pregnant',
      reproduction: { doubtfulSince: '2026-05-20' },
    });
    const checkedAgain = [...events, buildEvent('pregnancyCheck', '2026-05-25')];
    expect(readOn(buildHistory(checkedAgain), '2026-05-26').reproduction).toMatchObject({
      bredOn: '2026-03-01',
      doubtfulSince: null,
    });
  });

  it('volta para vazia quando o toque não acha prenhez', () => {
    const history = buildHistory([
      buildEvent('calving', '2025-12-01'),
      buildEvent('insemination', '2026-03-01'),
      buildEvent('pregnancyCheck', '2026-05-01', { result: 'empty' }),
    ]);
    expect(readOn(history, '2026-05-02').stage).toBe('open');
  });

  it('usa o tempo dito no toque quando ninguém anotou a cobertura', () => {
    const history = buildHistory([
      buildEvent('calving', '2025-12-01'),
      buildEvent('pregnancyCheck', '2026-06-01', { estimatedGestationDays: 90 }),
    ]);
    expect(readOn(history, '2026-06-02').reproduction).toMatchObject({
      kind: 'pregnant',
      bredOn: '2026-03-03',
      calvingOn: '2026-12-13',
    });
  });

  it('fica seca até parir de novo, e o parto encerra a gestação', () => {
    const history = buildHistory([
      buildEvent('calving', '2025-01-10'),
      buildEvent('insemination', '2025-03-10'),
      buildEvent('pregnancyCheck', '2025-05-10'),
      buildEvent('dryOff', '2025-10-20'),
      buildEvent('calving', '2025-12-19'),
    ]);
    expect(readOn(history, '2025-11-01')).toMatchObject({ stage: 'dry', milkingSince: null });
    expect(readOn(history, '2025-12-20')).toMatchObject({
      stage: 'fresh',
      milkingSince: '2025-12-19',
      reproduction: { kind: 'open' },
      calvings: ['2025-01-10', '2025-12-19'],
    });
  });

  it('separa bezerra de novilha aos 12 meses e chama de vaca só quem pariu', () => {
    const calf = buildHistory([], buildAnimal({ bornOn: day('2025-06-15') }));
    expect(readOn(calf, '2026-06-14').stage).toBe('calf');
    expect(readOn(calf, '2026-06-15').stage).toBe('heifer');
    expect(readOn(buildHistory([], buildAnimal({ bornOn: null })), '2026-06-15').stage).toBe(
      'heifer',
    );
  });

  it('continua sendo novilha enquanto espera a primeira cria', () => {
    const history = buildHistory([
      buildEvent('insemination', '2026-03-01'),
      buildEvent('pregnancyCheck', '2026-05-01'),
    ]);
    expect(readOn(history, '2026-06-01')).toMatchObject({
      stage: 'heifer',
      milkingSince: null,
      reproduction: { kind: 'pregnant' },
    });
  });

  it('sai do rebanho quando é vendida ou morre', () => {
    const history = buildHistory([
      buildEvent('calving', '2026-01-01'),
      buildEvent('sale', '2026-02-01'),
    ]);
    const before = readOn(history, '2026-01-31');
    const after = readOn(history, '2026-02-01');
    expect([isInHerd(before), isMilking(before)]).toEqual([true, true]);
    expect([isInHerd(after), isMilking(after)]).toEqual([false, false]);
    expect(after.stage).toBe('gone');
  });
});
