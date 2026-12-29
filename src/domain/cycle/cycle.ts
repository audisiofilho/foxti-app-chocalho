// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { addDays } from '../civil-date';
import type { CivilDate } from '../civil-date';
import { isCalfAge } from '../herd/animal';
import type { Animal } from '../herd/animal';
import type { AnimalHistory } from '../herd/animal-history';
import type { DayPeriod, HerdEvent, PregnancyCheckEvent } from '../herd/herd-event';
import type { HerdRules } from '../herd/herd-rules';

export type Reproduction =
  | { kind: 'open' }
  | { kind: 'bred'; bredOn: CivilDate; calvingOn: CivilDate }
  | {
      kind: 'pregnant';
      bredOn: CivilDate;
      calvingOn: CivilDate;
      /** Dia em que a vaca prenhe deu cio, o que põe a prenhez em dúvida. */
      doubtfulSince: CivilDate | null;
    };

/** Onde a vaca está no ciclo. É o que a lista, a ficha e a roda mostram. */
export type Stage =
  'calf' | 'heifer' | 'fresh' | 'open' | 'bred' | 'pregnant' | 'dry' | 'male' | 'gone';

export interface Heat {
  on: CivilDate;
  period: DayPeriod;
}

export interface CycleStatus {
  stage: Stage;
  /** Dias de parto, do mais antigo ao mais novo. */
  calvings: readonly CivilDate[];
  /** Parto que abriu a lactação em andamento. Nulo se ela não está dando leite. */
  milkingSince: CivilDate | null;
  /** Primeiro dia em que já pode ser coberta de novo. Nulo para quem nunca pariu. */
  restsUntil: CivilDate | null;
  reproduction: Reproduction;
  lastHeat: Heat | null;
  leftHerdOn: CivilDate | null;
}

type Progress = Omit<CycleStatus, 'stage' | 'restsUntil'>;

const OPEN: Reproduction = { kind: 'open' };

const NOTHING_HAPPENED: Progress = {
  calvings: [],
  milkingSince: null,
  reproduction: OPEN,
  lastHeat: null,
  leftHerdOn: null,
};

/** Lê a história do animal até o dia pedido e diz em que ponto do ciclo ele estava. */
export function readCycle(
  { animal, events }: AnimalHistory,
  today: CivilDate,
  rules: HerdRules,
): CycleStatus {
  const gestationDays = rules.gestationDays[animal.breed];
  const progress = events
    .filter((event) => event.date <= today)
    .reduce((state, event) => advance(state, event, gestationDays), NOTHING_HAPPENED);
  const lastCalving = progress.calvings.at(-1);
  const restsUntil = lastCalving ? addDays(lastCalving, rules.restDaysAfterCalving) : null;
  return { ...progress, restsUntil, stage: stageOf(animal, progress, restsUntil, today) };
}

export function isInHerd(cycle: CycleStatus): boolean {
  return cycle.leftHerdOn === null;
}

export function isMilking(cycle: CycleStatus): boolean {
  return isInHerd(cycle) && cycle.milkingSince !== null;
}

function advance(state: Progress, event: HerdEvent, gestationDays: number): Progress {
  switch (event.type) {
    case 'calving':
      return {
        ...state,
        calvings: [...state.calvings, event.date],
        milkingSince: event.date,
        reproduction: OPEN,
        lastHeat: null,
      };
    case 'heat':
      return {
        ...state,
        lastHeat: { on: event.date, period: event.period },
        reproduction: reproductionAfterHeat(state.reproduction, event.date),
      };
    case 'insemination':
    case 'mating':
      return { ...state, reproduction: bredOn(event.date, gestationDays) };
    case 'pregnancyCheck':
      return {
        ...state,
        reproduction: reproductionAfterCheck(state.reproduction, event, gestationDays),
      };
    case 'dryOff':
      return { ...state, milkingSince: null };
    case 'sale':
    case 'death':
      return { ...state, leftHerdOn: event.date };
    case 'vaccination':
    case 'treatment':
    case 'weaning':
      return state;
  }
}

function bredOn(date: CivilDate, gestationDays: number): Reproduction {
  return { kind: 'bred', bredOn: date, calvingOn: addDays(date, gestationDays) };
}

/** Cio depois da cobertura quer dizer que não pegou. Já a prenhe confirmada fica em dúvida. */
function reproductionAfterHeat(current: Reproduction, heatOn: CivilDate): Reproduction {
  return current.kind === 'pregnant' ? { ...current, doubtfulSince: heatOn } : OPEN;
}

function reproductionAfterCheck(
  current: Reproduction,
  check: PregnancyCheckEvent,
  gestationDays: number,
): Reproduction {
  if (check.result === 'empty') return OPEN;
  const conceivedOn =
    current.kind === 'open'
      ? addDays(check.date, -(check.estimatedGestationDays ?? 0))
      : current.bredOn;
  return {
    kind: 'pregnant',
    bredOn: conceivedOn,
    calvingOn: addDays(conceivedOn, gestationDays),
    doubtfulSince: null,
  };
}

function stageOf(
  animal: Animal,
  { calvings, leftHerdOn, milkingSince, reproduction }: Progress,
  restsUntil: CivilDate | null,
  today: CivilDate,
): Stage {
  if (leftHerdOn !== null) return 'gone';
  if (animal.sex === 'male') return 'male';
  if (calvings.length === 0) return isCalfAge(animal, today) ? 'calf' : 'heifer';
  if (milkingSince === null) return 'dry';
  if (reproduction.kind !== 'open') return reproduction.kind;
  return restsUntil !== null && today < restsUntil ? 'fresh' : 'open';
}
