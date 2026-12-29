// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { Metadata } from 'expo-router/server';

export { MilkSettingsScreen as default } from '@/features/settings/milk-settings-screen';

export function generateMetadata(): Metadata {
  return { title: 'Ordenha e preço | Chocalho' };
}
