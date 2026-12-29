// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';

import { buildAnimal, buildEvent, day } from '@/testing/herd-builders';

import { NEW_FARM_SETTINGS } from './farm-settings';
import { matchesFilter, matchesSearch } from './herd-filter';
import type { HerdFilter } from './herd-filter';
import type { HerdEvent } from './herd-event';
import { overviewOf } from './herd-overview';

const today = day('2026-06-10');

const herdOf = (...entries: [id: string, ...events: HerdEvent[]][]) =>
  overviewOf(
    {
      settings: NEW_FARM_SETTINGS,
      animals: entries.map(([id]) => buildAnimal({ id, name: id })),
      events: entries.flatMap(([, ...events]) => events),
      decisions: [],
      milkings: [],
    },
    today,
  );

describe('filtros do rebanho', () => {
  const at = (animalId: string) => ({ animalId });
  const { active } = herdOf(
    [
      'prenhe-em-leite',
      buildEvent('calving', '2025-12-01', at('prenhe-em-leite')),
      buildEvent('mating', '2026-03-01', at('prenhe-em-leite')),
      buildEvent('pregnancyCheck', '2026-05-05', at('prenhe-em-leite')),
    ],
    ['vazia', buildEvent('calving', '2026-02-01', at('vazia'))],
    [
      'seca-vazia',
      buildEvent('calving', '2025-06-01', at('seca-vazia')),
      buildEvent('dryOff', '2026-05-01', at('seca-vazia')),
    ],
    ['novilha'],
    ['vendida', buildEvent('sale', '2026-05-01', at('vendida'))],
  );
  const idsIn = (filter: HerdFilter) =>
    active
      .filter((member) => matchesFilter(member, filter))
      .map(({ history }) => history.animal.id);

  it('põe a mesma vaca em todos os filtros que valem para ela', () => {
    expect(idsIn('milking')).toEqual(['prenhe-em-leite', 'vazia']);
    expect(idsIn('pregnant')).toEqual(['prenhe-em-leite']);
    expect(idsIn('dry')).toEqual(['seca-vazia']);
  });

  it('conta como vazia a seca sem cria, mas não a novilha', () => {
    expect(idsIn('open')).toEqual(['vazia', 'seca-vazia']);
    expect(idsIn('heifers')).toEqual(['novilha']);
  });

  it('não mostra quem foi vendida', () => {
    expect(idsIn('all')).not.toContain('vendida');
  });
});

describe('busca no rebanho', () => {
  const grauna = buildAnimal({ name: 'Graúna', tag: '123' });

  it('acha sem acento, sem maiúscula e pelo brinco', () => {
    expect(matchesSearch(grauna, 'grau')).toBe(true);
    expect(matchesSearch(grauna, ' GRAÚNA ')).toBe(true);
    expect(matchesSearch(grauna, '12')).toBe(true);
    expect(matchesSearch(grauna, '23')).toBe(false);
    expect(matchesSearch(grauna, '')).toBe(true);
  });
});
