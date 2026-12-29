// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';

import { monthOf } from '@/domain/civil-date';
import { day } from '@/testing/herd-builders';

import { placeCalvings, pointOnWheel, sliceOf } from './wheel-geometry';

const calving = (animalId: string, yearFraction: number) => ({
  animalId,
  yearFraction,
  on: day('2026-06-10'),
  isConfirmed: true,
});

describe('desenho da roda', () => {
  it('começa em janeiro, no alto, e corre como o relógio', () => {
    expect(pointOnWheel(0, 100)).toEqual({ x: 0, y: -100 });
    expect(pointOnWheel(0.25, 100)).toEqual({ x: 100, y: 0 });
    expect(pointOnWheel(0.5, 100)).toEqual({ x: 0, y: 100 });
  });

  it('fecha dezembro no fim do ano, e não no começo', () => {
    expect(sliceOf(monthOf(day('2026-12-10'))).end).toBe(1);
    expect(sliceOf(monthOf(day('2026-01-10')))).toEqual({ start: 0, end: 31 / 365 });
  });

  it('desce um degrau quando dois partos caem juntos', () => {
    const track = { outerRadius: 100, markSize: 20 };
    const [first, second, far] = placeCalvings(
      [calving('a', 0), calving('b', 0.01), calving('c', 0.5)],
      track,
    );
    expect(first?.y).toBe(-100);
    expect(Math.hypot(second?.x ?? 0, second?.y ?? 0)).toBeCloseTo(80, 1);
    expect(far?.y).toBe(100);
  });
});
