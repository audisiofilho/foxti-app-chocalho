// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { CivilDate } from '@/domain/civil-date';
import type { HerdEventType } from '@/domain/herd/herd-event';
import type { Turn } from '@/domain/milk/milking';
import { TURN_SLUGS } from '@/texts/herd-words';

/** Como cada acontecimento aparece no endereço da tela de registro. */
export const EVENT_SLUGS: Readonly<Record<HerdEventType, string>> = {
  calving: 'pariu',
  heat: 'deu-cio',
  insemination: 'inseminou',
  mating: 'cobriu',
  pregnancyCheck: 'fez-o-toque',
  dryOff: 'secou',
  vaccination: 'vacinou',
  treatment: 'tomou-remedio',
  weaning: 'desmamou',
  sale: 'vendeu',
  death: 'morreu',
};

/** O animal vai como parâmetro, e não no caminho, porque o GitHub Pages só serve páginas prontas. */
export const routes = {
  today: '/',
  milking: '/ordenha',
  milkingOn: (date: CivilDate, turn: Turn) =>
    ({ pathname: '/ordenha', params: { dia: date, hora: TURN_SLUGS[turn] } }) as const,
  herd: '/rebanho',
  wheel: '/rebanho?ver=roda',
  numbers: '/numeros',
  settings: '/ajustes',
  brand: '/ajustes/ferro',
  milkSettings: '/ajustes/ordenha',
  reminderSettings: '/ajustes/aviso',
  ruleSettings: '/ajustes/prazos',
  report: '/ajustes/relatorio',
  backup: '/ajustes/copia',
  newAnimal: '/animal',
  animal: (id: string) => ({ pathname: '/vaca', params: { id } }) as const,
  editAnimal: (id: string) => ({ pathname: '/animal', params: { id } }) as const,
  register: '/registrar',
  registerEvent: (type: HerdEventType, animalId?: string) =>
    ({
      pathname: '/registrar',
      params: { acontecimento: EVENT_SLUGS[type], ...(animalId && { animal: animalId }) },
    }) as const,
  editEvent: (eventId: string) =>
    ({ pathname: '/registrar', params: { corrigir: eventId } }) as const,
} as const;
