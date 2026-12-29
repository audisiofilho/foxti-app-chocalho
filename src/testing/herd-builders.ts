// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { parseCivilDate } from '@/domain/civil-date';
import type { CivilDate } from '@/domain/civil-date';
import type { Animal } from '@/domain/herd/animal';
import { compareEvents } from '@/domain/herd/animal-history';
import type { AnimalHistory } from '@/domain/herd/animal-history';
import type { HerdEvent } from '@/domain/herd/herd-event';

type EventDetails<Type extends HerdEvent['type']> = Omit<
  Extract<HerdEvent, { type: Type }>,
  'id' | 'animalId' | 'date' | 'type'
>;

const USUAL_DETAILS: { [Type in HerdEvent['type']]: EventDetails<Type> } = {
  calving: { calves: [{ sex: 'female', animalId: null }] },
  heat: { period: 'morning' },
  insemination: { sire: '' },
  mating: { sire: '' },
  pregnancyCheck: { result: 'pregnant', estimatedGestationDays: null },
  dryOff: {},
  vaccination: { vaccine: 'other', name: 'Raiva', nextDoseOn: null },
  treatment: { medicine: '', withdrawalDays: 0 },
  weaning: {},
  sale: { priceInCents: null },
  death: { cause: '' },
};

export const day = (text: string): CivilDate => parseCivilDate(text);

export function buildAnimal(details: Partial<Animal> = {}): Animal {
  return {
    id: 'mimosa',
    name: 'Mimosa',
    tag: '118',
    breed: 'other',
    sex: 'female',
    bornOn: day('2020-01-10'),
    motherId: null,
    photo: null,
    ...details,
  };
}

export function buildEvent<Type extends HerdEvent['type']>(
  type: Type,
  date: string,
  details: Partial<EventDetails<Type>> & { animalId?: string } = {},
): HerdEvent {
  const { animalId = 'mimosa', ...rest } = details;
  return {
    id: `${animalId}-${type}-${date}`,
    animalId,
    date: day(date),
    type,
    ...USUAL_DETAILS[type],
    ...rest,
  } as HerdEvent;
}

export function buildHistory(events: HerdEvent[], animal: Animal = buildAnimal()): AnimalHistory {
  return { animal, events: [...events].sort(compareEvents) };
}
