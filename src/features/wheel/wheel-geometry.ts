// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { addMonths, firstDayOf } from '@/domain/civil-date';
import type { CivilMonth } from '@/domain/civil-date';
import type { Point } from '@/domain/farm-brand/farm-brand';
import type { ExpectedCalving } from '@/domain/wheel/herd-wheel';
import { yearFractionOf } from '@/domain/wheel/herd-wheel';

/** Janeiro fica no alto e o ano corre no sentido do relógio. */
export function pointOnWheel(yearFraction: number, radius: number): Point {
  const angle = yearFraction * 2 * Math.PI - Math.PI / 2;
  return { x: round(Math.cos(angle) * radius), y: round(Math.sin(angle) * radius) };
}

export function sectorPath(
  { start, end }: YearSlice,
  innerRadius: number,
  outerRadius: number,
): string {
  const outerStart = pointOnWheel(start, outerRadius);
  const outerEnd = pointOnWheel(end, outerRadius);
  const innerEnd = pointOnWheel(end, innerRadius);
  const innerStart = pointOnWheel(start, innerRadius);
  return [
    `M${outerStart.x} ${outerStart.y}`,
    `A${outerRadius} ${outerRadius} 0 0 1 ${outerEnd.x} ${outerEnd.y}`,
    `L${innerEnd.x} ${innerEnd.y}`,
    `A${innerRadius} ${innerRadius} 0 0 0 ${innerStart.x} ${innerStart.y}Z`,
  ].join('');
}

/** Pedaço do ano, de 0 a 1. */
export interface YearSlice {
  start: number;
  end: number;
}

export function sliceOf(month: CivilMonth): YearSlice {
  const firstDay = firstDayOf(month);
  const end = yearFractionOf(addMonths(firstDay, 1));
  return { start: yearFractionOf(firstDay), end: end === 0 ? 1 : end };
}

export interface PlacedCalving extends Point {
  calving: ExpectedCalving;
}

interface Track {
  outerRadius: number;
  markSize: number;
}

/** Partos no mesmo dia não se cobrem: o segundo desce um degrau para dentro da roda. */
export function placeCalvings(
  calvings: readonly ExpectedCalving[],
  { outerRadius, markSize }: Track,
): PlacedCalving[] {
  const placed: PlacedCalving[] = [];
  for (const calving of calvings) {
    let level = 0;
    let place = pointOnWheel(calving.yearFraction, outerRadius);
    while (placed.some((other) => isOverlapping(place, other, markSize))) {
      level += 1;
      place = pointOnWheel(calving.yearFraction, outerRadius - level * markSize);
    }
    placed.push({ calving, ...place });
  }
  return placed;
}

function isOverlapping(first: Point, second: Point, markSize: number): boolean {
  return Math.hypot(first.x - second.x, first.y - second.y) < markSize * 0.98;
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
