// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { Metadata } from 'expo-router/server';

export { BackupScreen as default } from '@/features/settings/backup-screen';

export function generateMetadata(): Metadata {
  return { title: 'Cópia de segurança | Chocalho' };
}
