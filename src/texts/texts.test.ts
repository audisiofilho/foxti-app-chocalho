// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';

import { planTasks } from '@/domain/agenda/agenda';
import type { TaskKind } from '@/domain/agenda/task';
import { readCycle } from '@/domain/cycle/cycle';
import type { HerdEvent } from '@/domain/herd/herd-event';
import { USUAL_HERD_RULES } from '@/domain/herd/herd-rules';
import { buildEvent, buildHistory, day } from '@/testing/herd-builders';

import {
  ageText,
  dateWithin,
  dayAndMonth,
  monthsAndDays,
  onWeekdayAndDate,
  relativeDay,
} from './dates';
import { listOf, litersNumber, litersText, money } from './quantities';
import { taskDetail, taskName } from './task-texts';

const today = day('2026-12-29');

describe('datas por extenso', () => {
  it('escreve o primeiro dia do mês como a gente fala', () => {
    expect(dayAndMonth(day('2027-01-01'))).toBe('1º de janeiro');
    expect(onWeekdayAndDate(day('2027-01-01'))).toBe('na sexta, 1º de janeiro');
    expect(onWeekdayAndDate(day('2026-12-27'))).toBe('no domingo, 27 de dezembro');
  });

  it('fala o dia do jeito mais curto que não confunde', () => {
    expect(relativeDay(today, today)).toBe('hoje');
    expect(relativeDay(day('2026-12-28'), today)).toBe('ontem');
    expect(relativeDay(day('2026-12-30'), today)).toBe('amanhã');
    expect(relativeDay(day('2026-12-26'), today)).toBe('no sábado');
    expect(relativeDay(day('2026-12-17'), today)).toBe('há 12 dias');
    expect(relativeDay(day('2027-01-07'), today)).toBe('em 9 dias');
  });

  it('só diz o ano quando o dia pode confundir', () => {
    expect(dateWithin(day('2027-05-12'), today)).toBe('12 de maio');
    expect(dateWithin(day('2026-03-24'), today)).toBe('24 de março');
    expect(dateWithin(day('2026-01-20'), today)).toBe('20 de janeiro de 2026');
  });

  it('conta a idade em dias, meses ou anos', () => {
    expect(ageText(day('2026-12-26'), today)).toBe('3 dias');
    expect(ageText(day('2026-07-19'), today)).toBe('5 meses');
    expect(ageText(day('2025-06-20'), today)).toBe('1 ano e 6 meses');
    expect(ageText(day('2020-11-10'), today)).toBe('6 anos');
  });

  it('conta o intervalo entre partos em meses e dias', () => {
    expect(monthsAndDays(396, today)).toBe('13 meses');
    expect(monthsAndDays(400, today)).toBe('13 meses e 4 dias');
  });
});

describe('quantidades', () => {
  it('escreve litros com vírgula e milhar com ponto', () => {
    expect(litersNumber(120)).toBe('12,0');
    expect(litersText(125)).toBe('12,5 litros');
    expect(litersText(10)).toBe('1 litro');
    expect(litersText(45_320)).toBe('4.532 litros');
  });

  it('escreve dinheiro como no Brasil', () => {
    expect(money(1_234_567)).toBe('R$ 12.345,67');
    expect(money(90)).toBe('R$ 0,90');
  });

  it('junta nomes com vírgula e "e"', () => {
    expect(listOf(['Boneca'])).toBe('Boneca');
    expect(listOf(['Boneca', 'Jurema', 'Lua'])).toBe('Boneca, Jurema e Lua');
  });
});

describe('texto dos avisos', () => {
  const describeTask = (kind: TaskKind, events: HerdEvent[], date: string) => {
    const history = buildHistory(events);
    const now = day(date);
    const task = planTasks([history], [], now, USUAL_HERD_RULES).find(
      (candidate) => candidate.kind === kind,
    );
    if (!task) return null;
    const cycle = readCycle(history, now, USUAL_HERD_RULES);
    return `${taskName(task)}. ${taskDetail(task, cycle, now)}`;
  };

  const calved = buildEvent('calving', '2025-12-01');
  const covered = [calved, buildEvent('insemination', '2026-03-01')];

  it('diz a hora de inseminar pelo período em que o cio foi visto', () => {
    const seenIn = (period: 'morning' | 'afternoon', on: string) =>
      describeTask('breed', [calved, buildEvent('heat', '2026-02-10', { period })], on);
    expect(seenIn('morning', '2026-02-10')).toBe('Inseminar. Hoje de tarde');
    expect(seenIn('afternoon', '2026-02-11')).toBe('Inseminar. Hoje de manhã');
  });

  it('explica o toque pelos dias de cobertura', () => {
    expect(describeTask('pregnancyCheck', covered, '2026-05-02')).toBe(
      'Fazer o toque. Coberta há 62 dias',
    );
  });

  it('cobra o atraso com o dia em que era para ser', () => {
    expect(describeTask('dryOff', covered, '2026-10-14')).toBe('Secar. Devia ser segunda');
    expect(describeTask('calving', covered, '2026-12-12')).toBe('Parto previsto. Era para ontem');
  });

  it('diz qual vacina repetir', () => {
    const rabies = buildEvent('vaccination', '2026-05-01', { nextDoseOn: day('2026-06-01') });
    expect(describeTask('booster', [rabies], '2026-05-30')).toBe(
      'Repetir a vacina Raiva. Na segunda',
    );
  });
});
