// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { HerdEventType } from '@/domain/herd/herd-event';
import type { FerroName } from '@/ui/ferro/ferro-shapes';

export const EVENT_FERROS: Readonly<Record<HerdEventType, FerroName>> = {
  calving: 'calving',
  heat: 'heat',
  insemination: 'insemination',
  mating: 'mating',
  pregnancyCheck: 'pregnancyCheck',
  dryOff: 'dryOff',
  vaccination: 'vaccination',
  treatment: 'treatment',
  weaning: 'weaning',
  sale: 'sale',
  death: 'death',
};
