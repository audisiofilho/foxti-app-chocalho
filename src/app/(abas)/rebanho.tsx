// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { Metadata } from 'expo-router/server';

export { HerdScreen as default } from '@/features/herd/herd-screen';

export function generateMetadata(): Metadata {
  return { title: 'Rebanho | Chocalho' };
}
