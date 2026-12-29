// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { FarmSettings } from '@/domain/herd/farm-settings';
import type { HerdRules } from '@/domain/herd/herd-rules';
import { notebookKeeper, useHerdBook } from '@/herd-book/herd-book';

export interface SettingsEditor {
  settings: FarmSettings;
  change(changes: Partial<FarmSettings>): void;
  changeRules(changes: Partial<HerdRules>): void;
}

/** Cada ajuste vale na hora, sem botão de salvar. */
export function useSettings(): SettingsEditor {
  const { settings } = useHerdBook().notebook;
  const change = (changes: Partial<FarmSettings>) => {
    notebookKeeper.save({ settings: { ...settings, ...changes } });
  };
  return {
    settings,
    change,
    changeRules(changes) {
      change({ rules: { ...settings.rules, ...changes } });
    },
  };
}
