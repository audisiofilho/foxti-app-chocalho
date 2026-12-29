// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { HerdWheel } from '@/domain/wheel/herd-wheel';

import { monthName } from './dates';
import { countOf } from './quantities';

/** O que a roda está dizendo, em uma frase. */
export function wheelHeadline({ milkingToday, shortage }: HerdWheel): string {
  if (milkingToday === 0) return 'Nenhuma vaca dando leite hoje.';
  if (shortage === null) return 'O leite do ano está coberto.';
  const month = monthName(shortage.month);
  return shortage.milkingCount === 0
    ? `Em ${month}, nenhuma vaca vai dar leite.`
    : `Em ${month}, só ${countOf(shortage.milkingCount, 'vaca vai', 'vacas vão')} dar leite.`;
}

export function wheelAdvice({ milkingToday, shortage }: HerdWheel): string {
  const today = countOf(milkingToday, 'vaca', 'vacas');
  if (milkingToday === 0) return 'Os partos marcados mostram quando o leite volta.';
  return shortage === null
    ? `Hoje são ${today}, e os partos marcados seguram o ano.`
    : `Hoje são ${today}. Para mudar isso, dê atenção às vazias agora.`;
}
