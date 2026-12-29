// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { Metadata } from 'expo-router/server';

export { RegisterScreen as default } from '@/features/register/register-screen';

export function generateMetadata(): Metadata {
  return { title: 'Registrar | Chocalho' };
}
