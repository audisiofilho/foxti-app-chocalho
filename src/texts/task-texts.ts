// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { EVENT_THAT_RESOLVES } from '@/domain/agenda/task';
import type { Task, TaskKind } from '@/domain/agenda/task';
import { daysBetween } from '@/domain/civil-date';
import type { CivilDate } from '@/domain/civil-date';
import type { CycleStatus } from '@/domain/cycle/cycle';
import type { DayPeriod } from '@/domain/herd/herd-event';

import { dateWithin, relativeDay } from './dates';
import { EVENT_VERBS } from './herd-words';
import { capitalize } from './sentences';

/** O que fazer, em poucas palavras. Serve para a lista e para o toque do celular. */
const TASK_NAMES: Readonly<Record<TaskKind, string>> = {
  calving: 'Parto previsto',
  breed: 'Inseminar',
  watchHeat: 'Observar o cio',
  dryOff: 'Secar',
  recheckPregnancy: 'Refazer o toque',
  pregnancyCheck: 'Fazer o toque',
  milkReleased: 'Leite volta para o tanque',
  brucellosisVaccine: 'Vacinar contra brucelose',
  booster: 'Repetir a vacina',
  weaning: 'Desmamar',
  readyToBreed: 'Já pode cobrir',
};

/** O botão que resolve o aviso, com as palavras do curral. */
export const RESOLVE_LABELS: Readonly<Record<TaskKind, string>> = {
  calving: EVENT_VERBS.calving,
  breed: EVENT_VERBS.insemination,
  watchHeat: EVENT_VERBS.heat,
  dryOff: EVENT_VERBS.dryOff,
  recheckPregnancy: EVENT_VERBS.pregnancyCheck,
  pregnancyCheck: EVENT_VERBS.pregnancyCheck,
  milkReleased: 'Entendi',
  brucellosisVaccine: EVENT_VERBS.vaccination,
  booster: EVENT_VERBS.vaccination,
  weaning: EVENT_VERBS.weaning,
  readyToBreed: EVENT_VERBS.heat,
};

/** Para aviso que não se adia: ou aconteceu, ou passou. Os outros mostram "Adiar". */
export const DISMISS_LABELS: Readonly<Partial<Record<TaskKind, string>>> = {
  watchHeat: 'Não deu cio',
  breed: 'Esperar o próximo cio',
};

/** Confirmação depois do toque no botão. No cio, já diz a hora de inseminar. */
export function resolvedText(kind: TaskKind, name: string, period: DayPeriod): string {
  const text = `${RESOLVE_LABELS[kind]}: ${name}.`;
  if (EVENT_THAT_RESOLVES[kind] !== 'heat') return text;
  return `${text} ${period === 'morning' ? 'Insemine hoje de tarde.' : 'Insemine amanhã de manhã.'}`;
}

export function taskName({ kind, vaccine }: Task): string {
  return vaccine === null ? TASK_NAMES[kind] : `${TASK_NAMES[kind]} ${vaccine}`;
}

/** O porquê ou o prazo, em uma linha embaixo do nome da vaca. */
export function taskDetail(task: Task, cycle: CycleStatus, today: CivilDate): string {
  if (task.dueOn < today) return overdueDetail(task, today);
  if (task.startsOn > today) return capitalize(relativeDay(task.startsOn, today));
  switch (task.kind) {
    case 'watchHeat':
    case 'brucellosisVaccine':
      return `Até ${task.dueOn === today ? 'hoje' : dateWithin(task.dueOn, today)}`;
    case 'breed':
      return cycle.lastHeat?.period === 'morning' ? 'Hoje de tarde' : 'Hoje de manhã';
    case 'readyToBreed':
      return 'Fim do descanso. Fique de olho no cio';
    case 'pregnancyCheck':
      return pregnancyCheckDetail(cycle, today);
    case 'recheckPregnancy':
      return 'Estava prenhe e deu cio';
    default:
      return 'Hoje';
  }
}

function overdueDetail(task: Task, today: CivilDate): string {
  if (task.kind === 'brucellosisVaccine') return 'Passou dos 8 meses. Fale com o veterinário';
  const name = task.kind === 'calving' ? 'Era para' : 'Devia ser';
  return `${name} ${relativeDay(task.dueOn, today).replace(/^n[oa] /, '')}`;
}

function pregnancyCheckDetail({ reproduction }: CycleStatus, today: CivilDate): string {
  if (reproduction.kind === 'open') return 'Hoje';
  return `Coberta há ${daysBetween(reproduction.bredOn, today)} dias`;
}
