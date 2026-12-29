// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import {
  addDays,
  addMonths,
  dayOfWeek,
  daysBetween,
  firstDayOf,
  monthsBetween,
  partsOf,
} from '@/domain/civil-date';
import type { CivilDate, CivilMonth } from '@/domain/civil-date';

import { countOf } from './quantities';

const WEEKDAYS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'] as const;
const MONTHS = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
] as const;
const DAYS_PER_WEEK = 7;
const MONTHS_PER_YEAR = 12;
const DAYS_WITHOUT_YEAR = 300;
/** Bezerra nova se conta em dias. Depois, em meses. */
const LONGEST_AGE_IN_DAYS = 60;
/** Novilha ainda se conta em ano e meses. Vaca, só em anos. */
const LONGEST_AGE_WITH_MONTHS = 36;

export function weekdayName(date: CivilDate): string {
  return WEEKDAYS[dayOfWeek(date)] ?? '';
}

export function monthName(month: CivilMonth): string {
  return MONTHS[partsOf(firstDayOf(month)).month - 1] ?? '';
}

export function shortMonthName(month: CivilMonth): string {
  return monthName(month).slice(0, 3);
}

/** "29 de dezembro", ou "1º de janeiro". */
export function dayAndMonth(date: CivilDate): string {
  const { day, month } = partsOf(date);
  return `${day === 1 ? '1º' : day} de ${MONTHS[month - 1]}`;
}

/** "terça, 29 de dezembro". */
export function weekdayAndDate(date: CivilDate): string {
  return `${weekdayName(date)}, ${dayAndMonth(date)}`;
}

/** "na sexta, 1º de janeiro", ou "no domingo, 27 de dezembro". */
export function onWeekdayAndDate(date: CivilDate): string {
  return `${prepositionFor(date)} ${weekdayAndDate(date)}`;
}

export function fullDate(date: CivilDate): string {
  return `${dayAndMonth(date)} de ${partsOf(date).year}`;
}

export function numericDate(date: CivilDate): string {
  const { day, month, year } = partsOf(date);
  return `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;
}

/** O ano só aparece quando faz falta: "12 de maio" está claro em dezembro, mas não dois anos depois. */
export function dateWithin(date: CivilDate, today: CivilDate): string {
  const isClear = Math.abs(daysBetween(date, today)) < DAYS_WITHOUT_YEAR;
  return isClear ? dayAndMonth(date) : fullDate(date);
}

/** "hoje", "ontem", "no sábado", "há 12 dias", "em 9 dias". */
export function relativeDay(date: CivilDate, today: CivilDate): string {
  const days = daysBetween(today, date);
  if (days === 0) return 'hoje';
  if (days === -1) return 'ontem';
  if (days === 1) return 'amanhã';
  if (Math.abs(days) < DAYS_PER_WEEK) return `${prepositionFor(date)} ${weekdayName(date)}`;
  return days < 0 ? `há ${-days} dias` : `em ${days} dias`;
}

/** "5h", "5h30". */
export function timeOfDay({ hour, minute }: { hour: number; minute: number }): string {
  return minute === 0 ? `${hour}h` : `${hour}h${String(minute).padStart(2, '0')}`;
}

export function ageText(bornOn: CivilDate, today: CivilDate): string {
  const days = daysBetween(bornOn, today);
  if (days === 0) return 'nasceu hoje';
  if (days < LONGEST_AGE_IN_DAYS) return countOf(days, 'dia', 'dias');
  const months = monthsBetween(bornOn, today);
  if (months < MONTHS_PER_YEAR) return countOf(months, 'mês', 'meses');
  const years = countOf(Math.floor(months / MONTHS_PER_YEAR), 'ano', 'anos');
  const extraMonths = months % MONTHS_PER_YEAR;
  if (months >= LONGEST_AGE_WITH_MONTHS || extraMonths === 0) return years;
  return `${years} e ${countOf(extraMonths, 'mês', 'meses')}`;
}

/** Intervalos longos ficam mais fáceis de entender em meses: "13 meses e 4 dias". */
export function monthsAndDays(days: number, reference: CivilDate): string {
  const end = addDays(reference, days);
  const months = monthsBetween(reference, end);
  const extraDays = daysBetween(addMonths(reference, months), end);
  const monthsText = countOf(months, 'mês', 'meses');
  return extraDays === 0 ? monthsText : `${monthsText} e ${countOf(extraDays, 'dia', 'dias')}`;
}

function prepositionFor(date: CivilDate): 'no' | 'na' {
  const day = dayOfWeek(date);
  return day === 0 || day === 6 ? 'no' : 'na';
}
