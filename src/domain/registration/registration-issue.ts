// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { daysBetween, monthsBetween } from '../civil-date';
import type { CivilDate } from '../civil-date';
import { readCycle } from '../cycle/cycle';
import type { CycleStatus } from '../cycle/cycle';
import type { AnimalHistory } from '../herd/animal-history';
import type { HerdEvent } from '../herd/herd-event';
import type { HerdRules } from '../herd/herd-rules';

export type RegistrationIssueCode =
  | 'future'
  | 'beforeBirth'
  | 'leftHerd'
  | 'notMilking'
  | 'alreadyWeaned'
  | 'tooYoungToBreed'
  | 'calvingTooSoon'
  | 'stillResting'
  | 'alreadyPregnant'
  | 'outsideBrucellosisAge';

export interface RegistrationIssue {
  code: RegistrationIssueCode;
  /** Impossível não dá para anotar. Estranho dá, depois que o produtor confirma. */
  severity: 'impossible' | 'unusual';
}

const FIRST_BREEDING_AGE_IN_MONTHS = 12;
/** Cio e nova prenhez levam pelo menos nove meses: dois partos mais perto que isso são engano. */
const SHORTEST_CALVING_INTERVAL_DAYS = 270;
/** Antes disso, a cria não sobrevive: a data da cobertura ou a vaca devem estar trocadas. */
const SHORTEST_GESTATION_DAYS = 240;
const BRUCELLOSIS_AGE_IN_MONTHS = { first: 3, last: 8 };

/** Confere um acontecimento contra a história do animal, sem contar ele mesmo quando é correção. */
export function findRegistrationIssue(
  event: HerdEvent,
  history: AnimalHistory,
  today: CivilDate,
  rules: HerdRules,
): RegistrationIssue | null {
  const { animal } = history;
  const others = { animal, events: history.events.filter(({ id }) => id !== event.id) };
  const cycle = readCycle(others, event.date, rules);
  const impossible = findImpossible(event, others, cycle, today);
  if (impossible) return { code: impossible, severity: 'impossible' };
  const unusual = findUnusual(event, others, cycle);
  return unusual && { code: unusual, severity: 'unusual' };
}

function findImpossible(
  event: HerdEvent,
  { animal, events }: AnimalHistory,
  cycle: CycleStatus,
  today: CivilDate,
): RegistrationIssueCode | null {
  if (event.date > today) return 'future';
  if (animal.bornOn !== null && event.date < animal.bornOn) return 'beforeBirth';
  if (cycle.leftHerdOn !== null) return 'leftHerd';
  if (event.type === 'dryOff' && cycle.milkingSince === null) return 'notMilking';
  if (event.type === 'weaning' && events.some(({ type }) => type === 'weaning')) {
    return 'alreadyWeaned';
  }
  return null;
}

function findUnusual(
  event: HerdEvent,
  { animal }: AnimalHistory,
  cycle: CycleStatus,
): RegistrationIssueCode | null {
  const ageInMonths = animal.bornOn === null ? null : monthsBetween(animal.bornOn, event.date);
  switch (event.type) {
    case 'calving':
      if (isYoungerThan(ageInMonths, FIRST_BREEDING_AGE_IN_MONTHS)) return 'tooYoungToBreed';
      return isCalvingTooSoon(event.date, cycle) ? 'calvingTooSoon' : null;
    case 'heat':
    case 'insemination':
    case 'mating':
      if (isYoungerThan(ageInMonths, FIRST_BREEDING_AGE_IN_MONTHS)) return 'tooYoungToBreed';
      if (event.type === 'heat') return null;
      if (cycle.reproduction.kind === 'pregnant') return 'alreadyPregnant';
      return cycle.restsUntil !== null && event.date < cycle.restsUntil ? 'stillResting' : null;
    case 'vaccination':
      return event.vaccine === 'brucellosis' && isOutsideBrucellosisAge(ageInMonths)
        ? 'outsideBrucellosisAge'
        : null;
    default:
      return null;
  }
}

function isYoungerThan(ageInMonths: number | null, months: number): boolean {
  return ageInMonths !== null && ageInMonths < months;
}

function isCalvingTooSoon(date: CivilDate, { calvings, reproduction }: CycleStatus): boolean {
  const lastCalving = calvings.at(-1);
  if (
    lastCalving !== undefined &&
    daysBetween(lastCalving, date) < SHORTEST_CALVING_INTERVAL_DAYS
  ) {
    return true;
  }
  return (
    reproduction.kind !== 'open' && daysBetween(reproduction.bredOn, date) < SHORTEST_GESTATION_DAYS
  );
}

function isOutsideBrucellosisAge(ageInMonths: number | null): boolean {
  if (ageInMonths === null) return true;
  return (
    ageInMonths < BRUCELLOSIS_AGE_IN_MONTHS.first || ageInMonths >= BRUCELLOSIS_AGE_IN_MONTHS.last
  );
}
