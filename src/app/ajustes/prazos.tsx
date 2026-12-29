// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { Metadata } from 'expo-router/server';

export { RuleSettingsScreen as default } from '@/features/settings/rule-settings-screen';

export function generateMetadata(): Metadata {
  return { title: 'Prazos do rebanho | Chocalho' };
}
