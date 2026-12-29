// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { Metadata } from 'expo-router/server';

export { NumbersScreen as default } from '@/features/numbers/numbers-screen';

export function generateMetadata(): Metadata {
  return { title: 'Números | Chocalho' };
}
