// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

export const BREEDS = [
  'girolando',
  'holstein',
  'jersey',
  'gir',
  'guzerat',
  'sindhi',
  'brownSwiss',
  'other',
] as const;

export type Breed = (typeof BREEDS)[number];

/** Dias de gestação pela raça da mãe. De onde saiu cada número: docs/regras-do-rebanho.md. */
export const USUAL_GESTATION_DAYS: Readonly<Record<Breed, number>> = {
  girolando: 285,
  holstein: 279,
  jersey: 279,
  gir: 287,
  guzerat: 285,
  sindhi: 285,
  brownSwiss: 285,
  other: 285,
};
