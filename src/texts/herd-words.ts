// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { Stage } from '@/domain/cycle/cycle';
import type { Animal } from '@/domain/herd/animal';
import type { Breed } from '@/domain/herd/breed';
import type { HerdEventType } from '@/domain/herd/herd-event';
import type { Turn } from '@/domain/milk/milking';

export const EVENT_VERBS: Readonly<Record<HerdEventType, string>> = {
  calving: 'Pariu',
  heat: 'Deu cio',
  insemination: 'Inseminou',
  mating: 'Cobriu',
  pregnancyCheck: 'Fez o toque',
  dryOff: 'Secou',
  vaccination: 'Vacinou',
  treatment: 'Tomou remédio',
  weaning: 'Desmamou',
  sale: 'Vendeu',
  death: 'Morreu',
};

export const STAGE_NAMES: Readonly<Record<Stage, string>> = {
  calf: 'Bezerra',
  heifer: 'Novilha',
  fresh: 'Parida',
  open: 'Vazia',
  bred: 'Coberta',
  pregnant: 'Prenhe',
  dry: 'Seca',
  male: 'Macho',
  gone: 'Saiu do rebanho',
};

export const BREED_NAMES: Readonly<Record<Breed, string>> = {
  girolando: 'Girolando',
  holstein: 'Holandesa',
  jersey: 'Jersey',
  gir: 'Gir',
  guzerat: 'Guzerá',
  sindhi: 'Sindi',
  brownSwiss: 'Pardo-suíça',
  other: 'Mestiça ou outra',
};

export const TURN_NAMES: Readonly<Record<Turn, string>> = {
  morning: 'manhã',
  afternoon: 'tarde',
  night: 'noite',
};

/** O mesmo, sem acento, para o endereço da tela. */
export const TURN_SLUGS: Readonly<Record<Turn, string>> = {
  morning: 'manha',
  afternoon: 'tarde',
  night: 'noite',
};

/** Bezerra recém-nascida pode ficar sem nome. O brinco, ou a falta dele, identifica. */
export function animalLabel({ name, tag }: Pick<Animal, 'name' | 'tag'>): string {
  if (name !== '') return name;
  return tag === '' ? 'Sem nome' : `Brinco ${tag}`;
}
