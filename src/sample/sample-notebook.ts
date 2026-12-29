// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { addDays, firstDayOf, monthOf } from '@/domain/civil-date';
import type { CivilDate } from '@/domain/civil-date';
import { historiesOf } from '@/domain/herd/animal-history';
import { NEW_FARM_SETTINGS } from '@/domain/herd/farm-settings';
import type { HerdNotebook } from '@/domain/herd/herd-notebook';

import { SAMPLE_BRAND } from './sample-brand';
import { SAMPLE_COWS } from './sample-cows';
import { historyOfSampleCow } from './sample-events';
import { sampleMilkings } from './sample-milk';

/** Uma fazenda inventada, com dois anos de caderno que terminam hoje. */
export function createSampleNotebook(
  today: CivilDate,
  currentTurn: 'morning' | 'afternoon',
): HerdNotebook {
  const stories = SAMPLE_COWS.map((cow) => historyOfSampleCow(cow, today));
  const animals = stories.flatMap((story) => story.animals);
  const events = stories.flatMap((story) => story.events);
  return {
    settings: {
      ...NEW_FARM_SETTINGS,
      farmName: 'Fazenda Cacimba Nova',
      brand: SAMPLE_BRAND,
      milkPrices: [
        { since: addDays(today, -730), centsPerLiter: 212 },
        { since: addDays(today, -210), centsPerLiter: 226 },
        { since: firstDayOf(monthOf(today)), centsPerLiter: 238 },
      ],
      isSample: true,
    },
    animals,
    events,
    decisions: [],
    milkings: sampleMilkings(historiesOf(animals, events), today, currentTurn),
  };
}
