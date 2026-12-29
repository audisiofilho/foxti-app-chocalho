// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { Metadata } from 'expo-router/server';

export { CowScreen as default } from '@/features/cow/cow-screen';

export function generateMetadata(): Metadata {
  return { title: 'Ficha da vaca | Chocalho' };
}
