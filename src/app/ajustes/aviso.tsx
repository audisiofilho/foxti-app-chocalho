// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { Metadata } from 'expo-router/server';

export { ReminderSettingsScreen as default } from '@/features/settings/reminder-settings-screen';

export function generateMetadata(): Metadata {
  return { title: 'Hora do aviso | Chocalho' };
}
