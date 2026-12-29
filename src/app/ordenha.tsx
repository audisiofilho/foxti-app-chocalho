// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { Metadata } from 'expo-router/server';

export { MilkingScreen as default } from '@/features/milking/milking-screen';

export function generateMetadata(): Metadata {
  return { title: 'Ordenha | Chocalho' };
}
