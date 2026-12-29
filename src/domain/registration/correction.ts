// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { CivilDate } from '../civil-date';
import type { Animal } from '../herd/animal';
import type { HerdEvent } from '../herd/herd-event';
import type { HerdNotebook } from '../herd/herd-notebook';
import type { NotebookChange } from '../herd/notebook-change';

/** Crias cadastradas por aquele parto. */
export function calvesBornIn(event: HerdEvent, notebook: HerdNotebook): Animal[] {
  if (event.type !== 'calving') return [];
  const ids = event.calves.map(({ animalId }) => animalId);
  return notebook.animals.filter(({ id }) => ids.includes(id));
}

/** Apagar um parto apaga junto as crias que ele cadastrou, com a história delas. */
export function removalOfEvent(event: HerdEvent, notebook: HerdNotebook): NotebookChange {
  const calfIds = calvesBornIn(event, notebook).map(({ id }) => id);
  return {
    removedEventIds: [
      event.id,
      ...notebook.events.filter(({ animalId }) => calfIds.includes(animalId)).map(({ id }) => id),
    ],
    removedAnimalIds: calfIds,
  };
}

/** Mudar o dia do parto muda o nascimento das crias. */
export function redatedCalving(
  event: HerdEvent,
  date: CivilDate,
  notebook: HerdNotebook,
): NotebookChange {
  return {
    events: [{ ...event, date }],
    animals: calvesBornIn(event, notebook).map((calf) => ({ ...calf, bornOn: date })),
  };
}

/** Tira o animal do caderno como se nunca tivesse entrado: serve para cadastro errado. */
export function removalOfAnimal(animalId: string, notebook: HerdNotebook): NotebookChange {
  return {
    removedAnimalIds: [animalId],
    removedEventIds: notebook.events
      .filter((event) => event.animalId === animalId)
      .map(({ id }) => id),
    animals: notebook.animals
      .filter(({ motherId }) => motherId === animalId)
      .map((calf) => ({ ...calf, motherId: null })),
    milkings: notebook.milkings
      .filter(({ yields }) => yields.some((known) => known.animalId === animalId))
      .map((milking) => ({
        ...milking,
        yields: milking.yields.filter((known) => known.animalId !== animalId),
      })),
  };
}
