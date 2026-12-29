// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

declare const civilDateBrand: unique symbol;
declare const civilMonthBrand: unique symbol;

/** Dia do calendário no formato AAAA-MM-DD, sem hora e sem fuso. */
export type CivilDate = string & { readonly [civilDateBrand]: true };

/** Mês do calendário no formato AAAA-MM. */
export type CivilMonth = string & { readonly [civilMonthBrand]: true };

export interface CivilDateParts {
  year: number;
  /** De 1 (janeiro) a 12 (dezembro). */
  month: number;
  day: number;
}

export class InvalidCivilDateError extends Error {
  constructor(text: string) {
    super(`"${text}" não é um dia do calendário.`);
    this.name = 'InvalidCivilDateError';
  }
}

const MILLISECONDS_PER_DAY = 86_400_000;
const MONTHS_PER_YEAR = 12;
const DAYS_PER_WEEK = 7;
const CIVIL_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function parseCivilDate(text: string): CivilDate {
  if (!isCivilDate(text)) throw new InvalidCivilDateError(text);
  return text;
}

export function isCivilDate(text: string): text is CivilDate {
  if (!CIVIL_DATE_PATTERN.test(text)) return false;
  const [year, month, day] = text.split('-').map(Number) as [number, number, number];
  return fromUtc(Date.UTC(year, month - 1, day)) === text;
}

export function civilDateFrom({ year, month, day }: CivilDateParts): CivilDate {
  return parseCivilDate(formatParts(year, month, day));
}

/** O dia que o relógio do aparelho mostra naquele instante. */
export function civilDateOf(moment: Date): CivilDate {
  return civilDateFrom({
    year: moment.getFullYear(),
    month: moment.getMonth() + 1,
    day: moment.getDate(),
  });
}

export function partsOf(date: CivilDate): CivilDateParts {
  const [year, month, day] = date.split('-').map(Number) as [number, number, number];
  return { year, month, day };
}

export function addDays(date: CivilDate, days: number): CivilDate {
  return fromUtc(toUtc(date) + days * MILLISECONDS_PER_DAY);
}

/** Soma meses e, se o dia não existir no mês de chegada, fica no último dia dele. */
export function addMonths(date: CivilDate, months: number): CivilDate {
  const { year, month, day } = partsOf(date);
  const monthIndex = year * MONTHS_PER_YEAR + (month - 1) + months;
  const targetYear = Math.floor(monthIndex / MONTHS_PER_YEAR);
  const targetMonth = (monthIndex % MONTHS_PER_YEAR) + 1;
  const lastDay = daysInMonth(targetYear, targetMonth);
  return civilDateFrom({ year: targetYear, month: targetMonth, day: Math.min(day, lastDay) });
}

export function daysBetween(start: CivilDate, end: CivilDate): number {
  return Math.round((toUtc(end) - toUtc(start)) / MILLISECONDS_PER_DAY);
}

/** Meses completos entre os dois dias. */
export function monthsBetween(start: CivilDate, end: CivilDate): number {
  const from = partsOf(start);
  const to = partsOf(end);
  const months = (to.year - from.year) * MONTHS_PER_YEAR + (to.month - from.month);
  return addMonths(start, months) > end ? months - 1 : months;
}

/** De 0 (domingo) a 6 (sábado). */
export function dayOfWeek(date: CivilDate): number {
  return new Date(toUtc(date)).getUTCDay();
}

export function monthOf(date: CivilDate): CivilMonth {
  return date.slice(0, 7) as CivilMonth;
}

export function firstDayOf(month: CivilMonth): CivilDate {
  return parseCivilDate(`${month}-01`);
}

export function lastDayOf(month: CivilMonth): CivilDate {
  return addDays(addMonths(firstDayOf(month), 1), -1);
}

export function daysFrom(start: CivilDate, count: number): CivilDate[] {
  return Array.from({ length: count }, (_, index) => addDays(start, index));
}

/** Semanas de domingo a sábado que cobrem o mês, com os dias vizinhos nas pontas. */
export function calendarWeeksOf(month: CivilMonth): CivilDate[][] {
  const firstDay = firstDayOf(month);
  const firstSunday = addDays(firstDay, -dayOfWeek(firstDay));
  const visibleDays = daysBetween(firstSunday, lastDayOf(month)) + 1;
  const weekCount = Math.ceil(visibleDays / DAYS_PER_WEEK);
  return Array.from({ length: weekCount }, (_, week) =>
    daysFrom(addDays(firstSunday, week * DAYS_PER_WEEK), DAYS_PER_WEEK),
  );
}

export function earliest(first: CivilDate, second: CivilDate): CivilDate {
  return first < second ? first : second;
}

export function latest(first: CivilDate, second: CivilDate): CivilDate {
  return first > second ? first : second;
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function toUtc(date: CivilDate): number {
  const { year, month, day } = partsOf(date);
  return Date.UTC(year, month - 1, day);
}

function fromUtc(milliseconds: number): CivilDate {
  const moment = new Date(milliseconds);
  return formatParts(
    moment.getUTCFullYear(),
    moment.getUTCMonth() + 1,
    moment.getUTCDate(),
  ) as CivilDate;
}

function formatParts(year: number, month: number, day: number): string {
  const pad = (value: number, length: number) => String(value).padStart(length, '0');
  return `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`;
}
