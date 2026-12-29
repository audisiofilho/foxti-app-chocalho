// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { Metadata } from 'expo-router/server';

export { ReportScreen as default } from '@/features/settings/report-screen';

export function generateMetadata(): Metadata {
  return { title: 'Relatório | Chocalho' };
}
