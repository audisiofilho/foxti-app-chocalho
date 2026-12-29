// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { monthsBetween } from '../civil-date';
import type { CivilDate } from '../civil-date';
import type { Breed } from './breed';

export type Sex = 'female' | 'male';

export interface Animal {
  id: string;
  name: string;
  /** Número do brinco. Vazio quando o animal ainda não tem. */
  tag: string;
  breed: Breed;
  sex: Sex;
  /** Nulo quando o produtor não sabe a data. */
  bornOn: CivilDate | null;
  motherId: string | null;
  /** Endereço da foto no aparelho. */
  photo: string | null;
}

const HEIFER_AGE_IN_MONTHS = 12;

export function ageInMonths(animal: Animal, today: CivilDate): number | null {
  return animal.bornOn === null ? null : monthsBetween(animal.bornOn, today);
}

/** Sem data de nascimento, o animal conta como adulto: bezerra nova sempre tem data. */
export function isCalfAge(animal: Animal, today: CivilDate): boolean {
  const months = ageInMonths(animal, today);
  return months !== null && months < HEIFER_AGE_IN_MONTHS;
}
