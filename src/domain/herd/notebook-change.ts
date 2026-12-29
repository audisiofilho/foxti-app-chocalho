// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { TaskDecision } from '../agenda/task';
import { startMilking } from '../milk/milking';
import type { Milking } from '../milk/milking';
import type { Animal } from './animal';
import type { FarmSettings } from './farm-settings';
import type { HerdEvent } from './herd-event';
import type { HerdNotebook } from './herd-notebook';

/**
 * Uma gravação no caderno, que entra inteira ou não entra. Parir, por exemplo, grava o acontecimento e
 * a cria juntos.
 */
export interface NotebookChange {
  settings?: FarmSettings;
  animals?: readonly Animal[];
  removedAnimalIds?: readonly string[];
  events?: readonly HerdEvent[];
  removedEventIds?: readonly string[];
  decisions?: readonly TaskDecision[];
  removedDecisionIds?: readonly string[];
  milkings?: readonly Milking[];
}

export function applyChange(notebook: HerdNotebook, change: NotebookChange): HerdNotebook {
  return {
    settings: change.settings ?? notebook.settings,
    animals: merge(notebook.animals, change.animals, change.removedAnimalIds, idOf),
    events: merge(notebook.events, change.events, change.removedEventIds, idOf),
    decisions: merge(notebook.decisions, change.decisions, change.removedDecisionIds, taskIdOf),
    milkings: merge(notebook.milkings, change.milkings, [], milkingKeyOf),
  };
}

/** A mudança que devolve o caderno ao que era antes. É o botão "Desfazer". */
export function revertOf(notebook: HerdNotebook, change: NotebookChange): NotebookChange {
  const animals = restore(notebook.animals, change.animals, change.removedAnimalIds, idOf);
  const events = restore(notebook.events, change.events, change.removedEventIds, idOf);
  const decisions = restore(
    notebook.decisions,
    change.decisions,
    change.removedDecisionIds,
    taskIdOf,
  );
  const milkings = change.milkings?.map(
    (changed) =>
      notebook.milkings.find((known) => milkingKeyOf(known) === milkingKeyOf(changed)) ??
      startMilking(changed.date, changed.turn),
  );
  return {
    ...(change.settings && { settings: notebook.settings }),
    animals: animals.saved,
    removedAnimalIds: animals.removedKeys,
    events: events.saved,
    removedEventIds: events.removedKeys,
    decisions: decisions.saved,
    removedDecisionIds: decisions.removedKeys,
    milkings: milkings ?? [],
  };
}

export function milkingKeyOf({ date, turn }: Milking): string {
  return `${date}:${turn}`;
}

type KeyOf<Item> = (item: Item) => string;

const idOf = ({ id }: { id: string }) => id;
const taskIdOf = ({ taskId }: TaskDecision) => taskId;

function merge<Item>(
  known: readonly Item[],
  saved: readonly Item[] = [],
  removedKeys: readonly string[] = [],
  keyOf: KeyOf<Item>,
): readonly Item[] {
  if (saved.length === 0 && removedKeys.length === 0) return known;
  const savedByKey = new Map(saved.map((item) => [keyOf(item), item]));
  const removed = new Set(removedKeys);
  const knownKeys = new Set(known.map(keyOf));
  return [
    ...known
      .filter((item) => !removed.has(keyOf(item)))
      .map((item) => savedByKey.get(keyOf(item)) ?? item),
    ...saved.filter((item) => !knownKeys.has(keyOf(item))),
  ];
}

function restore<Item>(
  known: readonly Item[],
  saved: readonly Item[] = [],
  removedKeys: readonly string[] = [],
  keyOf: KeyOf<Item>,
): { saved: Item[]; removedKeys: string[] } {
  const touched = new Set([...saved.map(keyOf), ...removedKeys]);
  const knownKeys = new Set(known.map(keyOf));
  return {
    saved: known.filter((item) => touched.has(keyOf(item))),
    removedKeys: saved.map(keyOf).filter((key) => !knownKeys.has(key)),
  };
}
