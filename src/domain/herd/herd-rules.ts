// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { USUAL_GESTATION_DAYS } from './breed';
import type { Breed } from './breed';

/** Prazos do manejo que o produtor pode mudar. As fontes estão em docs/regras-do-rebanho.md. */
export interface HerdRules {
  gestationDays: Record<Breed, number>;
  /** Quantos dias antes do parto previsto a vaca para de dar leite. */
  dryPeriodDays: number;
  /** Descanso depois do parto, antes de cobrir de novo. */
  restDaysAfterCalving: number;
  /** Dias entre a cobertura e o toque. */
  pregnancyCheckDays: number;
  /** Dias depois do parto em que o leite ainda é colostro. */
  colostrumDays: number;
  weaningDays: number;
}

export const USUAL_HERD_RULES: Readonly<HerdRules> = {
  gestationDays: { ...USUAL_GESTATION_DAYS },
  dryPeriodDays: 60,
  restDaysAfterCalving: 45,
  pregnancyCheckDays: 60,
  colostrumDays: 5,
  weaningDays: 60,
};
