// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { CivilDate } from '../civil-date';
import type { Sex } from './animal';

interface EventBase {
  id: string;
  animalId: string;
  date: CivilDate;
}

export type DayPeriod = 'morning' | 'afternoon';

export interface HeatEvent extends EventBase {
  type: 'heat';
  /** Decide a hora de inseminar: cio visto de manhã pede inseminação à tarde. */
  period: DayPeriod;
}

export interface InseminationEvent extends EventBase {
  type: 'insemination';
  sire: string;
}

export interface MatingEvent extends EventBase {
  type: 'mating';
  sire: string;
}

export interface PregnancyCheckEvent extends EventBase {
  type: 'pregnancyCheck';
  result: 'pregnant' | 'empty';
  /** Tempo de prenhez dito por quem fez o toque, quando ninguém anotou a cobertura. */
  estimatedGestationDays: number | null;
}

export interface CalfAtBirth {
  sex: Sex;
  /** Nulo quando a cria nasceu morta. */
  animalId: string | null;
}

export interface CalvingEvent extends EventBase {
  type: 'calving';
  calves: CalfAtBirth[];
}

export interface DryOffEvent extends EventBase {
  type: 'dryOff';
}

export interface VaccinationEvent extends EventBase {
  type: 'vaccination';
  vaccine: 'brucellosis' | 'other';
  name: string;
  nextDoseOn: CivilDate | null;
}

export interface TreatmentEvent extends EventBase {
  type: 'treatment';
  medicine: string;
  /** Dias de carência no leite, copiados da bula pelo produtor. */
  withdrawalDays: number;
}

export interface WeaningEvent extends EventBase {
  type: 'weaning';
}

export interface SaleEvent extends EventBase {
  type: 'sale';
  priceInCents: number | null;
}

export interface DeathEvent extends EventBase {
  type: 'death';
  cause: string;
}

export type HerdEvent =
  | HeatEvent
  | InseminationEvent
  | MatingEvent
  | PregnancyCheckEvent
  | CalvingEvent
  | DryOffEvent
  | VaccinationEvent
  | TreatmentEvent
  | WeaningEvent
  | SaleEvent
  | DeathEvent;

export type HerdEventType = HerdEvent['type'];

export const HERD_EVENT_TYPES = [
  'calving',
  'heat',
  'insemination',
  'mating',
  'pregnancyCheck',
  'dryOff',
  'vaccination',
  'treatment',
  'weaning',
  'sale',
  'death',
] as const satisfies readonly HerdEventType[];
