// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { addDays } from '../civil-date';
import type { CivilDate } from '../civil-date';
import { readCycle } from '../cycle/cycle';
import type { AnimalHistory } from '../herd/animal-history';
import type { HerdRules } from '../herd/herd-rules';

export type RestrictionReason = 'withdrawal' | 'colostrum' | 'lateGestation';

/** Motivo para o leite de uma vaca não ir para o tanque. */
export interface MilkRestriction {
  reason: RestrictionReason;
  since: CivilDate;
  /** Primeiro dia em que o leite volta para o tanque. Nulo no fim da gestação: só depois do parto. */
  releasedOn: CivilDate | null;
}

/** A IN 77/2018 proíbe entregar leite de vaca no último mês de gestação. */
const LATE_GESTATION_DAYS = 30;

export function milkRestrictionOn(
  history: AnimalHistory,
  date: CivilDate,
  rules: HerdRules,
): MilkRestriction | null {
  const active = [
    ...withdrawalsUntil(history, date),
    colostrumOn(history, date, rules),
    lateGestationOn(history, date, rules),
  ].filter((restriction) => restriction !== null && isActive(restriction, date));
  return active.reduce<MilkRestriction | null>(lastToEnd, null);
}

/**
 * O dia do remédio, ou do parto, não conta: com 4 dias de carência, o leite de quem foi tratada na
 * segunda volta para o tanque no sábado. O produtor não anota a hora, então a conta espera a mais, e
 * nunca a menos.
 */
export function releaseDate(since: CivilDate, days: number): CivilDate {
  return addDays(since, days + 1);
}

function withdrawalsUntil({ events }: AnimalHistory, date: CivilDate): MilkRestriction[] {
  return events.flatMap((event) =>
    event.type === 'treatment' && event.withdrawalDays > 0 && event.date <= date
      ? [
          {
            reason: 'withdrawal' as const,
            since: event.date,
            releasedOn: releaseDate(event.date, event.withdrawalDays),
          },
        ]
      : [],
  );
}

function colostrumOn(
  history: AnimalHistory,
  date: CivilDate,
  rules: HerdRules,
): MilkRestriction | null {
  const { milkingSince } = readCycle(history, date, rules);
  if (milkingSince === null) return null;
  return {
    reason: 'colostrum',
    since: milkingSince,
    releasedOn: releaseDate(milkingSince, rules.colostrumDays),
  };
}

function lateGestationOn(
  history: AnimalHistory,
  date: CivilDate,
  rules: HerdRules,
): MilkRestriction | null {
  const { reproduction } = readCycle(history, date, rules);
  if (reproduction.kind !== 'pregnant') return null;
  const since = addDays(reproduction.calvingOn, -LATE_GESTATION_DAYS);
  return since <= date ? { reason: 'lateGestation', since, releasedOn: null } : null;
}

function isActive({ releasedOn }: MilkRestriction, date: CivilDate): boolean {
  return releasedOn === null || date < releasedOn;
}

function lastToEnd(
  current: MilkRestriction | null,
  candidate: MilkRestriction | null,
): MilkRestriction | null {
  if (current === null || candidate === null) return current ?? candidate;
  if (current.releasedOn === null || candidate.releasedOn === null) {
    return current.releasedOn === null ? current : candidate;
  }
  return candidate.releasedOn > current.releasedOn ? candidate : current;
}
