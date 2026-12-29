// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { addDays, daysBetween } from '../civil-date';
import type { CivilDate } from '../civil-date';
import type { AnimalHistory } from '../herd/animal-history';
import type { DayPeriod, HerdEvent } from '../herd/herd-event';
import type { Task } from './task';

export interface ResolutionMoment {
  today: CivilDate;
  period: DayPeriod;
}

/**
 * O acontecimento que um toque no aviso anota, com a data de hoje. Nulo quando falta perguntar algo:
 * no parto, o sexo da cria; no toque, o resultado.
 */
export function quickResolution(
  task: Task,
  { events }: AnimalHistory,
  { today, period }: ResolutionMoment,
  id: string,
): HerdEvent | null {
  const base = { id, animalId: task.animalId, date: today };
  switch (task.kind) {
    case 'watchHeat':
    case 'readyToBreed':
      return { ...base, type: 'heat', period };
    case 'breed':
      return { ...base, type: 'insemination', sire: '' };
    case 'dryOff':
      return { ...base, type: 'dryOff' };
    case 'weaning':
      return { ...base, type: 'weaning' };
    case 'brucellosisVaccine':
      return {
        ...base,
        type: 'vaccination',
        vaccine: 'brucellosis',
        name: 'Brucelose',
        nextDoseOn: null,
      };
    case 'booster':
      return {
        ...base,
        type: 'vaccination',
        vaccine: 'other',
        name: task.vaccine ?? '',
        nextDoseOn: nextDoseAfter(events, task, today),
      };
    case 'calving':
    case 'pregnancyCheck':
    case 'recheckPregnancy':
    case 'milkReleased':
      return null;
  }
}

/** Mantém o intervalo que o produtor escolheu na dose anterior. */
function nextDoseAfter(
  events: readonly HerdEvent[],
  task: Task,
  today: CivilDate,
): CivilDate | null {
  const lastDose = events.findLast(
    (event) => event.type === 'vaccination' && event.name === task.vaccine,
  );
  if (lastDose?.type !== 'vaccination' || lastDose.nextDoseOn === null) return null;
  return addDays(today, daysBetween(lastDose.date, lastDose.nextDoseOn));
}
