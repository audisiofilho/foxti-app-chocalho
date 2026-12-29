// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { CivilDate } from '@/domain/civil-date';
import type { CalvingEvent, HerdEvent } from '@/domain/herd/herd-event';

import { dateWithin } from './dates';
import { listOf, money } from './quantities';
import { capitalize } from './sentences';

/** O detalhe do acontecimento na linha do tempo. Vazio quando o verbo já diz tudo. */
export function eventDetail(
  event: HerdEvent,
  today: CivilDate,
  nameOf: (animalId: string) => string,
): string {
  switch (event.type) {
    case 'heat':
      return event.period === 'morning' ? 'Visto de manhã' : 'Visto de tarde';
    case 'insemination':
    case 'mating':
      return event.sire;
    case 'pregnancyCheck':
      return event.result === 'pregnant' ? 'Prenhe' : 'Vazia';
    case 'calving':
      return calvesText(event, nameOf);
    case 'vaccination':
      return event.nextDoseOn
        ? `${event.name}. Próxima dose em ${dateWithin(event.nextDoseOn, today)}`
        : event.name;
    case 'treatment':
      return [event.medicine, withdrawalText(event.withdrawalDays)].filter(Boolean).join('. ');
    case 'sale':
      return event.priceInCents === null ? '' : money(event.priceInCents);
    case 'death':
      return event.cause;
    case 'dryOff':
    case 'weaning':
      return '';
  }
}

function calvesText({ calves }: CalvingEvent, nameOf: (animalId: string) => string): string {
  const texts = calves.map(({ animalId, sex }) => {
    if (animalId === null) return 'cria nasceu morta';
    return `${sex === 'female' ? 'fêmea' : 'macho'}, ${nameOf(animalId)}`;
  });
  return capitalize(listOf(texts));
}

function withdrawalText(days: number): string {
  if (days === 0) return 'Sem carência no leite';
  return `Carência de ${days} ${days === 1 ? 'dia' : 'dias'}`;
}
