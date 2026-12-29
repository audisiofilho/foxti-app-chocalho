// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { CivilDate } from '../civil-date';
import type { HerdEventType } from '../herd/herd-event';

/** Do mais urgente ao que pode esperar. */
export const TASK_KINDS = [
  'calving',
  'breed',
  'watchHeat',
  'dryOff',
  'recheckPregnancy',
  'pregnancyCheck',
  'milkReleased',
  'brucellosisVaccine',
  'booster',
  'weaning',
  'readyToBreed',
] as const;

export type TaskKind = (typeof TASK_KINDS)[number];

/** Um aviso do chocalho: o que fazer, com quem e até quando. */
export interface Task {
  /** Muda quando muda o acontecimento de origem, então corrigir o registro refaz o aviso. */
  id: string;
  kind: TaskKind;
  animalId: string;
  /** Nome da vacina, quando o aviso é de repetir uma. */
  vaccine: string | null;
  startsOn: CivilDate;
  /** Último dia antes de contar como atrasado. */
  dueOn: CivilDate;
  /** Passou do prazo, some: observar cio de ontem não serve mais. */
  expires: boolean;
}

/** O que o produtor decidiu sobre um aviso. Sem data, é para não avisar mais. */
export interface TaskDecision {
  taskId: string;
  postponedTo: CivilDate | null;
}

/** Acontecimento que resolve o aviso. Nulo quando basta tomar ciência. */
export const EVENT_THAT_RESOLVES: Readonly<Record<TaskKind, HerdEventType | null>> = {
  calving: 'calving',
  breed: 'insemination',
  watchHeat: 'heat',
  dryOff: 'dryOff',
  recheckPregnancy: 'pregnancyCheck',
  pregnancyCheck: 'pregnancyCheck',
  milkReleased: null,
  brucellosisVaccine: 'vaccination',
  booster: 'vaccination',
  weaning: 'weaning',
  readyToBreed: 'heat',
};
