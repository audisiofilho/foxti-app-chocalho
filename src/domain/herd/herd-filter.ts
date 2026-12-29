// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { isMilking } from '../cycle/cycle';
import type { Animal } from './animal';
import type { HerdMember } from './herd-overview';

export const HERD_FILTERS = [
  'all',
  'milking',
  'dry',
  'pregnant',
  'open',
  'heifers',
  'calves',
  'males',
] as const;

export type HerdFilter = (typeof HERD_FILTERS)[number];

/** Uma vaca pode estar em mais de um: em leite e prenhe, por exemplo. */
export function matchesFilter({ cycle }: HerdMember, filter: HerdFilter): boolean {
  switch (filter) {
    case 'all':
      return true;
    case 'milking':
      return isMilking(cycle);
    case 'dry':
      return cycle.stage === 'dry';
    case 'pregnant':
      return cycle.reproduction.kind === 'pregnant';
    case 'open':
      return isOpenCow(cycle);
    case 'heifers':
      return cycle.stage === 'heifer';
    case 'calves':
      return cycle.stage === 'calf';
    case 'males':
      return cycle.stage === 'male';
  }
}

/** Acha pelo nome, sem exigir acento, ou pelo começo do brinco. */
export function matchesSearch({ name, tag }: Animal, search: string): boolean {
  const wanted = simplify(search);
  return wanted === '' || simplify(name).includes(wanted) || tag.startsWith(wanted);
}

function isOpenCow({ reproduction, stage }: HerdMember['cycle']): boolean {
  return stage === 'open' || (stage === 'dry' && reproduction.kind === 'open');
}

function simplify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
    .toLowerCase();
}
