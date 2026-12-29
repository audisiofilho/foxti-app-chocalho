// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { FarmBrand } from '../farm-brand/farm-brand';
import type { MilkingsPerDay } from '../milk/milking';
import type { MilkPrice } from '../numbers/daily-milk';
import { USUAL_HERD_RULES } from './herd-rules';
import type { HerdRules } from './herd-rules';

export type ThemePreference = 'system' | 'light' | 'dark';

export interface ReminderSettings {
  isOn: boolean;
  hour: number;
  minute: number;
}

export interface FarmSettings {
  farmName: string;
  /** Vazio enquanto o produtor não desenha o dele. */
  brand: FarmBrand;
  milkingsPerDay: MilkingsPerDay;
  milkPrices: readonly MilkPrice[];
  rules: HerdRules;
  reminder: ReminderSettings;
  theme: ThemePreference;
  /** Rebanho inventado, para conhecer o aplicativo. */
  isSample: boolean;
}

export const NEW_FARM_SETTINGS: Readonly<FarmSettings> = {
  farmName: '',
  brand: [],
  milkingsPerDay: 2,
  milkPrices: [],
  rules: USUAL_HERD_RULES,
  reminder: { isOn: true, hour: 5, minute: 0 },
  theme: 'system',
  isSample: false,
};
