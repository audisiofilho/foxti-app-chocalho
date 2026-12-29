// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { askReminderPermission, readReminderPermission } from '@/platform/reminders';
import type { ReminderPermission } from '@/platform/reminders';

/** Relê quando a pessoa volta dos ajustes do celular. */
export function useReminderPermission() {
  const [permission, setPermission] = useState<ReminderPermission | null>(null);
  useEffect(() => {
    const read = () => {
      void readReminderPermission().then(setPermission);
    };
    read();
    const subscription = AppState.addEventListener('change', read);
    return () => {
      subscription.remove();
    };
  }, []);
  return {
    permission,
    ask: () => {
      void askReminderPermission().then(setPermission);
    },
  };
}
