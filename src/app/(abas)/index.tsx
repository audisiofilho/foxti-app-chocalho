// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { Metadata } from 'expo-router/server';

export { TodayScreen as default } from '@/features/today/today-screen';

export function generateMetadata(): Metadata {
  return { title: 'Chocalho: o caderno do rebanho que toca na hora certa' };
}
