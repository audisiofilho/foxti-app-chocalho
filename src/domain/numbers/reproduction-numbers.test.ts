// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';

import { buildAnimal, buildEvent, buildHistory, day } from '@/testing/herd-builders';

import type { HerdEvent } from '../herd/herd-event';
import { USUAL_HERD_RULES } from '../herd/herd-rules';
import { reproductionNumbers } from './reproduction-numbers';

const today = day('2026-06-10');
const cow = (id: string, ...events: HerdEvent[]) => buildHistory(events, buildAnimal({ id }));
const numbersOf = (...histories: ReturnType<typeof cow>[]) =>
  reproductionNumbers(histories, today, USUAL_HERD_RULES);

describe('intervalo entre partos e dias em aberto', () => {
  it('mede o intervalo mais recente de cada vaca e tira a média', () => {
    const regular = cow(
      'regular',
      buildEvent('calving', '2024-01-01'),
      buildEvent('calving', '2025-02-01'),
      buildEvent('calving', '2026-02-06'),
    );
    const late = cow(
      'atrasada',
      buildEvent('calving', '2024-11-01'),
      buildEvent('calving', '2026-02-04'),
    );
    expect(numbersOf(regular, late).calvingInterval).toBe((370 + 460) / 2);
  });

  it('não inventa intervalo de quem pariu uma vez só', () => {
    expect(numbersOf(cow('nova', buildEvent('calving', '2026-02-01'))).calvingInterval).toBeNull();
  });

  it('para de contar os dias em aberto na cobertura e continua na vazia', () => {
    const { daysOpen, averageDaysOpen } = numbersOf(
      cow('coberta', buildEvent('calving', '2026-02-01'), buildEvent('mating', '2026-04-22')),
      cow('vazia', buildEvent('calving', '2026-02-10')),
    );
    expect(daysOpen).toEqual([
      { animalId: 'vazia', days: 120, isCounting: true },
      { animalId: 'coberta', days: 80, isCounting: false },
    ]);
    expect(averageDaysOpen).toBe(100);
  });

  it('deixa de fora quem saiu do rebanho e quem nunca pariu', () => {
    const { daysOpen } = numbersOf(
      cow('vendida', buildEvent('calving', '2026-02-01'), buildEvent('sale', '2026-05-01')),
      cow('novilha'),
    );
    expect(daysOpen).toEqual([]);
  });
});
