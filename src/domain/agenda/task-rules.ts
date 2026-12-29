// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { addDays, addMonths, daysBetween } from '../civil-date';
import type { CivilDate } from '../civil-date';
import type { CycleStatus } from '../cycle/cycle';
import { ageInMonths, isCalfAge } from '../herd/animal';
import type { AnimalHistory } from '../herd/animal-history';
import type { VaccinationEvent } from '../herd/herd-event';
import type { HerdRules } from '../herd/herd-rules';
import { milkRestrictionOn, releaseDate } from '../milk/milk-restriction';
import type { Task, TaskKind } from './task';

export interface TaskContext {
  history: AnimalHistory;
  cycle: CycleStatus;
  today: CivilDate;
  rules: HerdRules;
}

type TaskRule = (context: TaskContext) => Task[];

const HEAT_CYCLE_DAYS = 21;
/** O cio volta entre 19 e 23 dias. */
const HEAT_CYCLE_MARGIN_DAYS = 2;
/** Na coberta, um cio que não voltou basta: o próximo passo é o toque. */
const HEAT_CYCLES_TO_WATCH_WHEN_BRED = 1;
/** Depois disso, a conta feita a partir do último cio visto já não acerta. */
const HEAT_CYCLES_TO_WATCH_WHEN_OPEN = 3;
const PREGNANCY_CHECK_TOLERANCE_DAYS = 14;
const RECHECK_TOLERANCE_DAYS = 7;
const WEANING_TOLERANCE_DAYS = 7;
const BRUCELLOSIS_FIRST_MONTH = 3;
const BRUCELLOSIS_LAST_MONTH = 8;
/** Adulta sem vacina anotada quase sempre foi vacinada antes de existir o caderno. */
const BRUCELLOSIS_OVERDUE_LIMIT_MONTHS = 12;

/** Cada regra olha um animal e diz que avisos nascem da história dele. */
export const TASK_RULES: readonly TaskRule[] = [
  calving,
  breedAfterHeat,
  watchHeat,
  dryOff,
  pregnancyCheck,
  milkReleased,
  brucellosisVaccine,
  boosters,
  weaning,
  readyToBreed,
];

function calving({ history, cycle }: TaskContext): Task[] {
  if (cycle.reproduction.kind === 'open') return [];
  const { bredOn, calvingOn } = cycle.reproduction;
  return [taskFor(history, 'calving', bredOn, { startsOn: calvingOn, dueOn: calvingOn })];
}

function dryOff({ history, cycle, rules }: TaskContext): Task[] {
  if (cycle.reproduction.kind === 'open' || cycle.milkingSince === null) return [];
  const { bredOn, calvingOn } = cycle.reproduction;
  const dryOffOn = addDays(calvingOn, -rules.dryPeriodDays);
  return [taskFor(history, 'dryOff', bredOn, { startsOn: dryOffOn, dueOn: dryOffOn })];
}

function pregnancyCheck({ history, cycle, rules }: TaskContext): Task[] {
  const { reproduction } = cycle;
  if (reproduction.kind === 'bred') {
    const startsOn = addDays(reproduction.bredOn, rules.pregnancyCheckDays);
    const dueOn = addDays(startsOn, PREGNANCY_CHECK_TOLERANCE_DAYS);
    return [taskFor(history, 'pregnancyCheck', reproduction.bredOn, { startsOn, dueOn })];
  }
  if (reproduction.kind === 'pregnant' && reproduction.doubtfulSince !== null) {
    const startsOn = reproduction.doubtfulSince;
    const dueOn = addDays(startsOn, RECHECK_TOLERANCE_DAYS);
    return [taskFor(history, 'recheckPregnancy', startsOn, { startsOn, dueOn })];
  }
  return [];
}

/** Cio visto de manhã, insemina à tarde. Visto à tarde, insemina na manhã seguinte. */
function breedAfterHeat({ history, cycle }: TaskContext): Task[] {
  const { lastHeat, reproduction, restsUntil } = cycle;
  if (lastHeat === null || reproduction.kind !== 'open') return [];
  if (restsUntil !== null && lastHeat.on < restsUntil) return [];
  const breedOn = lastHeat.period === 'morning' ? lastHeat.on : addDays(lastHeat.on, 1);
  return [
    taskFor(history, 'breed', lastHeat.on, { startsOn: breedOn, dueOn: breedOn, expires: true }),
  ];
}

function watchHeat({ history, cycle, today }: TaskContext): Task[] {
  const lastSign = lastHeatSign(cycle);
  if (lastSign === null) return [];
  const daysSinceSign = daysBetween(lastSign, today);
  const cycleNumber = Math.max(
    1,
    Math.ceil((daysSinceSign - HEAT_CYCLE_MARGIN_DAYS) / HEAT_CYCLE_DAYS),
  );
  const lastCycleToWatch =
    cycle.reproduction.kind === 'bred'
      ? HEAT_CYCLES_TO_WATCH_WHEN_BRED
      : HEAT_CYCLES_TO_WATCH_WHEN_OPEN;
  if (cycleNumber > lastCycleToWatch) return [];
  const expectedOn = addDays(lastSign, cycleNumber * HEAT_CYCLE_DAYS);
  const startsOn = addDays(expectedOn, -HEAT_CYCLE_MARGIN_DAYS);
  if (cycle.restsUntil !== null && startsOn < cycle.restsUntil) return [];
  const dueOn = addDays(expectedOn, HEAT_CYCLE_MARGIN_DAYS);
  return [taskFor(history, 'watchHeat', expectedOn, { startsOn, dueOn, expires: true })];
}

/** A cobertura também marca o relógio do cio: se não pegar, ele volta no mesmo prazo. */
function lastHeatSign({ lastHeat, reproduction }: CycleStatus): CivilDate | null {
  if (reproduction.kind === 'pregnant') return null;
  if (reproduction.kind === 'bred') return reproduction.bredOn;
  return lastHeat?.on ?? null;
}

function readyToBreed({ history, cycle }: TaskContext): Task[] {
  const { lastHeat, milkingSince, reproduction, restsUntil } = cycle;
  if (restsUntil === null || milkingSince === null) return [];
  if (reproduction.kind !== 'open' || (lastHeat !== null && lastHeat.on >= restsUntil)) return [];
  const dueOn = addDays(restsUntil, HEAT_CYCLE_DAYS - 1);
  return [
    taskFor(history, 'readyToBreed', milkingSince, { startsOn: restsUntil, dueOn, expires: true }),
  ];
}

function milkReleased({ history, cycle, rules }: TaskContext): Task[] {
  const { milkingSince } = cycle;
  if (milkingSince === null) return [];
  const releases = history.events.flatMap((event) =>
    event.type === 'treatment' && event.withdrawalDays > 0
      ? [releaseDate(event.date, event.withdrawalDays)]
      : [],
  );
  const releasedOn = [releaseDate(milkingSince, rules.colostrumDays), ...releases].sort().at(-1);
  if (releasedOn === undefined) return [];
  if (milkRestrictionOn(history, releasedOn, rules) !== null) return [];
  return [
    taskFor(history, 'milkReleased', releasedOn, {
      startsOn: releasedOn,
      dueOn: releasedOn,
      expires: true,
    }),
  ];
}

function brucellosisVaccine({ history, today }: TaskContext): Task[] {
  const { animal, events } = history;
  if (animal.sex === 'male' || animal.bornOn === null) return [];
  if (events.some((event) => event.type === 'vaccination' && event.vaccine === 'brucellosis')) {
    return [];
  }
  const months = ageInMonths(animal, today);
  if (months === null || months >= BRUCELLOSIS_OVERDUE_LIMIT_MONTHS) return [];
  return [
    taskFor(history, 'brucellosisVaccine', animal.bornOn, {
      startsOn: addMonths(animal.bornOn, BRUCELLOSIS_FIRST_MONTH),
      dueOn: addMonths(animal.bornOn, BRUCELLOSIS_LAST_MONTH),
    }),
  ];
}

function boosters({ history }: TaskContext): Task[] {
  const vaccinations = history.events.filter((event) => event.type === 'vaccination');
  return vaccinations.flatMap((event) =>
    event.nextDoseOn === null || hasLaterDose(vaccinations, event)
      ? []
      : [
          taskFor(history, 'booster', event.id, {
            startsOn: event.nextDoseOn,
            dueOn: event.nextDoseOn,
            vaccine: event.name,
          }),
        ],
  );
}

function hasLaterDose(vaccinations: VaccinationEvent[], dose: VaccinationEvent): boolean {
  return vaccinations.some(
    (other) => other.name === dose.name && other.id !== dose.id && other.date > dose.date,
  );
}

function weaning({ history, today, rules }: TaskContext): Task[] {
  const { animal, events } = history;
  if (animal.bornOn === null || !isCalfAge(animal, today)) return [];
  if (events.some((event) => event.type === 'weaning')) return [];
  const startsOn = addDays(animal.bornOn, rules.weaningDays);
  return [
    taskFor(history, 'weaning', animal.bornOn, {
      startsOn,
      dueOn: addDays(startsOn, WEANING_TOLERANCE_DAYS),
    }),
  ];
}

interface TaskWindow {
  startsOn: CivilDate;
  dueOn: CivilDate;
  expires?: boolean;
  vaccine?: string | null;
}

function taskFor(
  { animal }: AnimalHistory,
  kind: TaskKind,
  origin: string,
  { startsOn, dueOn, expires = false, vaccine = null }: TaskWindow,
): Task {
  return {
    id: `${kind}:${animal.id}:${origin}`,
    kind,
    animalId: animal.id,
    vaccine,
    startsOn,
    dueOn,
    expires,
  };
}
