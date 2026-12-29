// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';

import { buildAnimal, buildEvent, day } from '@/testing/herd-builders';

import { startMilking } from '../milk/milking';
import { NEW_FARM_SETTINGS } from './farm-settings';
import type { HerdNotebook } from './herd-notebook';
import { applyChange, revertOf } from './notebook-change';
import type { NotebookChange } from './notebook-change';

const morning = {
  ...startMilking(day('2026-06-10'), 'morning'),
  yields: [{ animalId: 'mimosa', deciliters: 120, destination: 'tank' as const }],
};

const notebook: HerdNotebook = {
  settings: { ...NEW_FARM_SETTINGS, farmName: 'Boa Vista' },
  animals: [buildAnimal(), buildAnimal({ id: 'estrela', name: 'Estrela' })],
  events: [buildEvent('calving', '2026-01-01'), buildEvent('heat', '2026-03-01')],
  decisions: [{ taskId: 'a', postponedTo: day('2026-06-12') }],
  milkings: [morning],
};

const applyAndRevert = (change: NotebookChange) =>
  applyChange(applyChange(notebook, change), revertOf(notebook, change));

describe('mudança no caderno', () => {
  it('troca o que já existe no mesmo lugar e acrescenta o que é novo', () => {
    const { animals } = applyChange(notebook, {
      animals: [buildAnimal({ name: 'Mimosa Velha' }), buildAnimal({ id: 'garoa', name: 'Garoa' })],
    });
    expect(animals.map(({ name }) => name)).toEqual(['Mimosa Velha', 'Estrela', 'Garoa']);
  });

  it('desfaz um parto junto com a cria', () => {
    const calving = buildEvent('calving', '2026-06-10');
    const change = { events: [calving], animals: [buildAnimal({ id: 'cria', name: '' })] };
    expect(applyChange(notebook, change).animals).toHaveLength(3);
    expect(applyAndRevert(change)).toEqual(notebook);
  });

  it('desfaz a correção e a exclusão de um acontecimento', () => {
    const correction = { ...buildEvent('heat', '2026-03-01'), date: day('2026-03-02') };
    expect(applyAndRevert({ events: [correction] })).toEqual(notebook);
    const removal = { removedEventIds: ['mimosa-heat-2026-03-01'] };
    expect(applyChange(notebook, removal).events).toHaveLength(1);
    expect(applyAndRevert(removal).events).toEqual(expect.arrayContaining([...notebook.events]));
  });

  it('desfaz ajuste, adiamento e ordenha', () => {
    const changed = applyAndRevert({
      settings: { ...notebook.settings, farmName: 'Outra' },
      decisions: [
        { taskId: 'a', postponedTo: null },
        { taskId: 'b', postponedTo: null },
      ],
      milkings: [{ ...morning, yields: [] }],
    });
    expect(changed).toEqual(notebook);
  });

  it('volta para uma ordenha vazia quando ela não existia antes', () => {
    const afternoon = { ...morning, turn: 'afternoon' as const };
    const { milkings } = applyAndRevert({ milkings: [afternoon] });
    expect(milkings).toEqual([morning, startMilking(day('2026-06-10'), 'afternoon')]);
  });
});
