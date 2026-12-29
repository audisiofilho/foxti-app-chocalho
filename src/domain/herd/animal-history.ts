// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { Animal } from './animal';
import { HERD_EVENT_TYPES } from './herd-event';
import type { HerdEvent } from './herd-event';

/** O animal e tudo o que aconteceu com ele, do mais antigo ao mais novo. */
export interface AnimalHistory {
  animal: Animal;
  events: readonly HerdEvent[];
}

export function historiesOf(
  animals: readonly Animal[],
  events: readonly HerdEvent[],
): AnimalHistory[] {
  const eventsByAnimal = new Map<string, HerdEvent[]>();
  for (const event of events) {
    const known = eventsByAnimal.get(event.animalId);
    if (known) known.push(event);
    else eventsByAnimal.set(event.animalId, [event]);
  }
  return animals.map((animal) => ({
    animal,
    events: (eventsByAnimal.get(animal.id) ?? []).sort(compareEvents),
  }));
}

/**
 * No mesmo dia, vale a ordem natural do curral: primeiro o cio, depois a cobertura. Sem isso, um cio
 * anotado por último apagaria a inseminação daquele dia.
 */
export function compareEvents(first: HerdEvent, second: HerdEvent): number {
  if (first.date !== second.date) return first.date < second.date ? -1 : 1;
  return HERD_EVENT_TYPES.indexOf(first.type) - HERD_EVENT_TYPES.indexOf(second.type);
}
