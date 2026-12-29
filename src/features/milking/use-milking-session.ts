// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';

import type { CivilDate } from '@/domain/civil-date';
import type { Animal } from '@/domain/herd/animal';
import { nextPending, recordYield, skipAnimal, yieldOf } from '@/domain/milk/milking';
import type { MilkDestination, Milking, MilkingStop, Turn } from '@/domain/milk/milking';
import { turnStatusOf } from '@/domain/milk/turn-status';
import type { TurnStatus } from '@/domain/milk/turn-status';
import { notebookKeeper, useHerdBook } from '@/herd-book/herd-book';

export interface MilkingSession {
  status: TurnStatus;
  /** A vaca da vez. Nulo quando é hora do fechamento. */
  current: { stop: MilkingStop; animal: Animal } | null;
  previousId: string | null;
  goTo(animalId: string): void;
  record(deciliters: number, destination: MilkDestination): void;
  skip(): void;
  showSummary(): void;
}

type Position = { kind: 'next' } | { kind: 'cow'; animalId: string } | { kind: 'summary' };

/** Conduz a ordenha: uma vaca por vez, gravando cada uma na hora em que é anotada. */
export function useMilkingSession(date: CivilDate, turn: Turn): MilkingSession {
  const { herd, notebook } = useHerdBook();
  const { rules } = notebook.settings;
  const status = turnStatusOf(herd.histories, notebook.milkings, { date, turn }, rules);
  const [position, setPosition] = useState<Position>({ kind: 'next' });
  const { milking, progress, queue } = status;
  const currentId = positionToId(position, progress.nextId);
  const currentIndex = queue.findIndex(({ animalId }) => animalId === currentId);
  const stop = queue[currentIndex];
  const animal = stop && herd.members.get(stop.animalId)?.history.animal;

  const advance = (updated: Milking) => {
    notebookKeeper.save({ milkings: [updated] });
    const nextId = nextPending(queue, updated, currentId);
    setPosition(nextId === null ? { kind: 'summary' } : { kind: 'cow', animalId: nextId });
  };

  return {
    status,
    current: stop && animal ? { stop, animal } : null,
    previousId: queue[currentIndex - 1]?.animalId ?? null,
    goTo(animalId) {
      setPosition({ kind: 'cow', animalId });
    },
    record(deciliters, destination) {
      if (stop) advance(recordYield(milking, { animalId: stop.animalId, deciliters, destination }));
    },
    skip() {
      if (!stop) return;
      const isRecorded = yieldOf(milking, stop.animalId) !== null;
      if (isRecorded) advance(milking);
      else advance(skipAnimal(milking, stop.animalId));
    },
    showSummary() {
      setPosition({ kind: 'summary' });
    },
  };
}

function positionToId(position: Position, nextId: string | null): string | null {
  switch (position.kind) {
    case 'next':
      return nextId;
    case 'cow':
      return position.animalId;
    case 'summary':
      return null;
  }
}
