// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { Metadata } from 'expo-router/server';

export { SettingsScreen as default } from '@/features/settings/settings-screen';

export function generateMetadata(): Metadata {
  return { title: 'Ajustes | Chocalho' };
}
