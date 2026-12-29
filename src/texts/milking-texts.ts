// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { CivilDate } from '@/domain/civil-date';
import type { LastYield } from '@/domain/milk/last-yield';
import type { MilkDrop } from '@/domain/milk/milk-drop';
import { droppedDeciliters } from '@/domain/milk/milk-drop';
import type { MilkRestriction } from '@/domain/milk/milk-restriction';
import type { Turn } from '@/domain/milk/milking';
import type { MilkingSummary } from '@/domain/milk/milking-summary';

import { onWeekdayAndDate, relativeDay } from './dates';
import { TURN_NAMES } from './herd-words';
import { litersText } from './quantities';
import { capitalize } from './sentences';

/** "Ontem de manhã deu 12,8 litros". */
export function lastYieldText(last: LastYield | null, turn: Turn, date: CivilDate): string {
  if (last === null) return 'Primeira ordenha dela no caderno';
  const when = `${relativeDay(last.date, date)} de ${TURN_NAMES[turn]}`;
  return `${capitalize(when)} deu ${litersText(last.deciliters)}`;
}

export function restrictionReason({ reason, since }: MilkRestriction): string {
  switch (reason) {
    case 'withdrawal':
      return `Tomou remédio ${onWeekdayAndDate(since)}.`;
    case 'colostrum':
      return `Pariu ${onWeekdayAndDate(since)}. O leite ainda é colostro.`;
    case 'lateGestation':
      return 'Está no último mês de gestação e já devia estar seca.';
  }
}

export function releaseText({ releasedOn }: MilkRestriction): string {
  return releasedOn === null
    ? 'Só libera depois do parto e do colostro.'
    : `Libera ${onWeekdayAndDate(releasedOn)}.`;
}

/** "6,2 litros a menos que ontem de manhã". */
export function comparisonText(
  { comparison }: MilkingSummary,
  turn: Turn,
  date: CivilDate,
): string | null {
  if (comparison === null) return null;
  const { difference, previousDate } = comparison;
  const reference = `${relativeDay(previousDate, date)} de ${TURN_NAMES[turn]}`;
  if (difference === 0) return `Igual a ${reference}`;
  const direction = difference > 0 ? 'a mais' : 'a menos';
  return `${litersText(Math.abs(difference))} ${direction} que ${reference}`;
}

export function dropText(drop: MilkDrop, name: string): string {
  return `${name} caiu ${litersText(droppedDeciliters(drop))}. Vale olhar.`;
}
