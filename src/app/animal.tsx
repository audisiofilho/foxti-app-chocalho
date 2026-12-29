// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { Metadata } from 'expo-router/server';

export { AnimalScreen as default } from '@/features/animal/animal-screen';

export function generateMetadata(): Metadata {
  return { title: 'Cadastro | Chocalho' };
}
