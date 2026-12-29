// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { addDays, daysBetween } from '../civil-date';
import type { CivilDate } from '../civil-date';
import type { Animal, Sex } from '../herd/animal';
import type { DayPeriod, HerdEvent, HerdEventType } from '../herd/herd-event';
import type { NotebookChange } from '../herd/notebook-change';

export interface CalfAnswer {
  sex: Sex | null;
  isAlive: boolean;
  name: string;
  tag: string;
}

/** As respostas de todas as perguntas possíveis. Cada acontecimento usa só as dele. */
export interface EventForm {
  period: DayPeriod;
  sire: string;
  checkResult: 'pregnant' | 'empty' | null;
  /** Meses de prenhez ditos no toque, quando ninguém anotou a cobertura. */
  gestationMonths: number;
  calves: readonly CalfAnswer[];
  vaccine: 'brucellosis' | 'other';
  vaccineName: string;
  /** Dias até a próxima dose. Zero quando não há. */
  nextDoseInDays: number;
  medicine: string;
  withdrawalDays: number | null;
  priceInCents: number | null;
  cause: string;
}

export type MissingAnswer = 'checkResult' | 'calfSex' | 'vaccineName' | 'withdrawalDays';

export const EMPTY_CALF: CalfAnswer = { sex: null, isAlive: true, name: '', tag: '' };

const DAYS_PER_GESTATION_MONTH = 30;

export function emptyForm(period: DayPeriod): EventForm {
  return {
    period,
    sire: '',
    checkResult: null,
    gestationMonths: 3,
    calves: [EMPTY_CALF],
    vaccine: 'other',
    vaccineName: '',
    nextDoseInDays: 0,
    medicine: '',
    withdrawalDays: null,
    priceInCents: null,
    cause: '',
  };
}

/** As respostas de um acontecimento já anotado, para corrigir. */
export function formOf(event: HerdEvent, period: DayPeriod): EventForm {
  const form = emptyForm(period);
  switch (event.type) {
    case 'heat':
      return { ...form, period: event.period };
    case 'insemination':
    case 'mating':
      return { ...form, sire: event.sire };
    case 'pregnancyCheck':
      return {
        ...form,
        checkResult: event.result,
        gestationMonths: event.estimatedGestationDays
          ? Math.round(event.estimatedGestationDays / DAYS_PER_GESTATION_MONTH)
          : form.gestationMonths,
      };
    case 'vaccination':
      return {
        ...form,
        vaccine: event.vaccine,
        vaccineName: event.vaccine === 'brucellosis' ? '' : event.name,
        nextDoseInDays: event.nextDoseOn ? daysBetween(event.date, event.nextDoseOn) : 0,
      };
    case 'treatment':
      return { ...form, medicine: event.medicine, withdrawalDays: event.withdrawalDays };
    case 'sale':
      return { ...form, priceInCents: event.priceInCents };
    case 'death':
      return { ...form, cause: event.cause };
    case 'calving':
    case 'dryOff':
    case 'weaning':
      return form;
  }
}

/** A primeira pergunta sem resposta. Nulo quando dá para anotar. */
export function missingAnswer(type: HerdEventType, form: EventForm): MissingAnswer | null {
  if (type === 'pregnancyCheck' && form.checkResult === null) return 'checkResult';
  if (type === 'calving' && form.calves.some(({ sex }) => sex === null)) return 'calfSex';
  if (type === 'vaccination' && form.vaccine === 'other' && form.vaccineName.trim() === '') {
    return 'vaccineName';
  }
  if (type === 'treatment' && form.withdrawalDays === null) return 'withdrawalDays';
  return null;
}

export interface EventOrigin {
  id: string;
  animal: Animal;
  date: CivilDate;
  /** Falso quando já se sabe o dia da cobertura: aí os meses ditos no toque não entram na conta. */
  needsGestationEstimate: boolean;
}

/** Monta o que vai para o caderno. O parto traz junto o cadastro das crias vivas. */
export function changeFromForm(
  type: HerdEventType,
  form: EventForm,
  origin: EventOrigin,
  createId: () => string,
): NotebookChange {
  if (type !== 'calving') return { events: [eventFromForm(type, form, origin)] };
  const { animal: mother, date, id } = origin;
  const births = form.calves.map(({ isAlive, name, sex, tag }) => ({
    sex: sex ?? 'female',
    calf: isAlive
      ? {
          id: createId(),
          name: name.trim(),
          tag: tag.trim(),
          breed: mother.breed,
          sex: sex ?? ('female' as const),
          bornOn: date,
          motherId: mother.id,
          photo: null,
        }
      : null,
  }));
  return {
    animals: births.flatMap(({ calf }) => calf ?? []),
    events: [
      {
        id,
        animalId: mother.id,
        date,
        type: 'calving',
        calves: births.map(({ calf, sex }) => ({ sex, animalId: calf?.id ?? null })),
      },
    ],
  };
}

function eventFromForm(
  type: Exclude<HerdEventType, 'calving'>,
  form: EventForm,
  { animal, date, id, needsGestationEstimate }: EventOrigin,
): HerdEvent {
  const base = { id, animalId: animal.id, date };
  switch (type) {
    case 'heat':
      return { ...base, type, period: form.period };
    case 'insemination':
    case 'mating':
      return { ...base, type, sire: form.sire.trim() };
    case 'pregnancyCheck':
      return {
        ...base,
        type,
        result: form.checkResult ?? 'empty',
        estimatedGestationDays: needsGestationEstimate
          ? form.gestationMonths * DAYS_PER_GESTATION_MONTH
          : null,
      };
    case 'vaccination':
      return {
        ...base,
        type,
        vaccine: form.vaccine,
        name: form.vaccine === 'brucellosis' ? 'Brucelose' : form.vaccineName.trim(),
        nextDoseOn:
          form.vaccine === 'other' && form.nextDoseInDays > 0
            ? addDays(date, form.nextDoseInDays)
            : null,
      };
    case 'treatment':
      return {
        ...base,
        type,
        medicine: form.medicine.trim(),
        withdrawalDays: form.withdrawalDays ?? 0,
      };
    case 'sale':
      return { ...base, type, priceInCents: form.priceInCents };
    case 'death':
      return { ...base, type, cause: form.cause.trim() };
    case 'dryOff':
    case 'weaning':
      return { ...base, type };
  }
}
