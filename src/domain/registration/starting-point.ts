// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { addDays, earliest, latest } from '../civil-date';
import type { CivilDate } from '../civil-date';
import type { Animal } from '../herd/animal';
import type { HerdEvent } from '../herd/herd-event';
import type { HerdRules } from '../herd/herd-rules';

/** Como o animal está no dia em que entra no caderno. */
export type StartingPoint =
  | { kind: 'milking'; lastCalvingOn: CivilDate; expectedCalvingOn: CivilDate | null }
  | { kind: 'dry'; lastCalvingOn: CivilDate; expectedCalvingOn: CivilDate | null }
  | { kind: 'neverCalved'; expectedCalvingOn: CivilDate | null };

/**
 * Transforma "está dando leite, pariu em março e está prenhe" nos acontecimentos que faltam. Assim a
 * vaca que já existia antes do caderno entra com as datas e os avisos certos.
 */
export function eventsFromStartingPoint(
  animal: Animal,
  startingPoint: StartingPoint,
  today: CivilDate,
  rules: HerdRules,
  createId: () => string,
): HerdEvent[] {
  const base = (date: CivilDate) => ({ id: createId(), animalId: animal.id, date });
  const events: HerdEvent[] = [];
  const { expectedCalvingOn } = startingPoint;
  if (startingPoint.kind !== 'neverCalved') {
    events.push({ ...base(startingPoint.lastCalvingOn), type: 'calving', calves: [] });
  }
  if (expectedCalvingOn !== null) {
    const bredOn = earliest(addDays(expectedCalvingOn, -rules.gestationDays[animal.breed]), today);
    events.push({ ...base(bredOn), type: 'mating', sire: '' });
    events.push({
      ...base(today),
      type: 'pregnancyCheck',
      result: 'pregnant',
      estimatedGestationDays: null,
    });
  }
  if (startingPoint.kind === 'dry') {
    const plannedDryOff =
      expectedCalvingOn === null ? today : addDays(expectedCalvingOn, -rules.dryPeriodDays);
    const dryOffOn = latest(startingPoint.lastCalvingOn, earliest(plannedDryOff, today));
    events.push({ ...base(dryOffOn), type: 'dryOff' });
  }
  return events;
}
