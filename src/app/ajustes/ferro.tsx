// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { Metadata } from 'expo-router/server';

export { BrandScreen as default } from '@/features/brand/brand-screen';

export function generateMetadata(): Metadata {
  return { title: 'O ferro da fazenda | Chocalho' };
}
