// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { addDays } from '@/domain/civil-date';
import type { CivilDate } from '@/domain/civil-date';
import type { Animal } from '@/domain/herd/animal';
import type { HerdEvent } from '@/domain/herd/herd-event';
import { USUAL_HERD_RULES } from '@/domain/herd/herd-rules';

import type { SampleCalving, SampleCow } from './sample-cows';

interface SampleHistory {
  animals: Animal[];
  events: HerdEvent[];
}

type EventWithoutIds = HerdEvent extends infer Event
  ? Event extends HerdEvent
    ? Omit<Event, 'id' | 'animalId'>
    : never
  : never;

const RABIES_DAYS_AGO = 360;
const RABIES_INTERVAL_DAYS = 365;
const RABIES_MINIMUM_AGE_DAYS = 90;
const BRUCELLOSIS_AGE_DAYS = 130;
const CALF_SOLD_AT_DAYS = 45;
/** Nenhuma vaca pare no dia exato da conta. */
const CALVING_SURPRISE_DAYS = [-4, 2, -1, 5, 3, -3, 1];
const CHECK_AFTER_DAYS = 63;
const BULL = 'Touro Sereno';
const SEMEN = 'Sêmen do Barroso';

/** Conta a história de uma vaca do exemplo, do primeiro parto anotado até hoje. */
export function historyOfSampleCow(cow: SampleCow, today: CivilDate): SampleHistory {
  const daysAgo = (days: number) => addDays(today, -days);
  const calvings = cow.calvings.map((calving, index) => ({
    ...calving,
    on: daysAgo(calving.daysAgo),
    calfId: calfIdOf(cow, calving, index),
  }));
  const details: EventWithoutIds[] = [
    ...calvings.flatMap((calving, index) => [
      ...(index > 0 ? pregnancyBefore(cow, calving.on, index) : []),
      {
        type: 'calving' as const,
        date: calving.on,
        calves: [{ sex: calving.calf.sex, animalId: calving.calfId }],
      },
    ]),
    ...currentPregnancy(cow, daysAgo),
    ...(cow.dryOffDaysAgo === undefined
      ? []
      : [{ type: 'dryOff' as const, date: daysAgo(cow.dryOffDaysAgo) }]),
    ...(cow.heats ?? []).map(({ daysAgo: days, period }) => ({
      type: 'heat' as const,
      date: daysAgo(days),
      period,
    })),
    ...(cow.treatments ?? []).map(({ daysAgo: days, ...treatment }) => ({
      type: 'treatment' as const,
      date: daysAgo(days),
      ...treatment,
    })),
    ...vaccinesOf(cow, daysAgo),
    ...(cow.weanedAtDays === undefined
      ? []
      : [{ type: 'weaning' as const, date: daysAgo(cow.ageInDays - cow.weanedAtDays) }]),
  ];
  const soldCalves = calvings.filter(({ calf }) => calf.sex === 'male' || !calf.staysAs);
  return {
    animals: [toAnimal(cow, today), ...soldCalves.map((calving) => toSoldCalf(cow, calving))],
    events: [
      ...details.map((event) => withIds(event, cow.id)),
      ...soldCalves
        .filter(({ on }) => addDays(on, CALF_SOLD_AT_DAYS) <= today)
        .map(({ calfId, on }) =>
          withIds(
            { type: 'sale', date: addDays(on, CALF_SOLD_AT_DAYS), priceInCents: null },
            calfId,
          ),
        ),
    ],
  };
}

function pregnancyBefore(cow: SampleCow, calvingOn: CivilDate, index: number): EventWithoutIds[] {
  const surprise = CALVING_SURPRISE_DAYS[(cow.tag.length + index * 3 + cow.name.length) % 7] ?? 0;
  const gestationDays = USUAL_HERD_RULES.gestationDays[cow.breed] + surprise;
  const bredOn = addDays(calvingOn, -gestationDays);
  return [
    { type: 'heat', date: bredOn, period: 'morning' },
    { type: 'insemination', date: bredOn, sire: SEMEN },
    checkOn(addDays(bredOn, CHECK_AFTER_DAYS)),
    { type: 'dryOff', date: addDays(calvingOn, -USUAL_HERD_RULES.dryPeriodDays) },
  ];
}

function currentPregnancy(
  { breeding }: SampleCow,
  daysAgo: (days: number) => CivilDate,
): EventWithoutIds[] {
  if (!breeding) return [];
  const bredOn = daysAgo(breeding.daysAgo);
  const covering: EventWithoutIds[] =
    breeding.method === 'insemination'
      ? [
          { type: 'heat', date: bredOn, period: 'morning' },
          { type: 'insemination', date: bredOn, sire: SEMEN },
        ]
      : [{ type: 'mating', date: bredOn, sire: BULL }];
  return breeding.isChecked ? [...covering, checkOn(addDays(bredOn, CHECK_AFTER_DAYS))] : covering;
}

function checkOn(date: CivilDate): EventWithoutIds {
  return { type: 'pregnancyCheck', date, result: 'pregnant', estimatedGestationDays: null };
}

function vaccinesOf(cow: SampleCow, daysAgo: (days: number) => CivilDate): EventWithoutIds[] {
  const rabies: EventWithoutIds = {
    type: 'vaccination',
    date: daysAgo(RABIES_DAYS_AGO),
    vaccine: 'other',
    name: 'Raiva',
    nextDoseOn: addDays(daysAgo(RABIES_DAYS_AGO), RABIES_INTERVAL_DAYS),
  };
  const brucellosis: EventWithoutIds = {
    type: 'vaccination',
    date: daysAgo(cow.ageInDays - BRUCELLOSIS_AGE_DAYS),
    vaccine: 'brucellosis',
    name: 'Brucelose',
    nextDoseOn: null,
  };
  return [
    ...(cow.ageInDays - RABIES_DAYS_AGO > RABIES_MINIMUM_AGE_DAYS ? [rabies] : []),
    ...(cow.isBrucellosisVaccinated ? [brucellosis] : []),
  ];
}

function calfIdOf(cow: SampleCow, { calf }: SampleCalving, index: number): string {
  return calf.sex === 'female' && calf.staysAs ? calf.staysAs : `cria-${cow.id}-${index + 1}`;
}

function toAnimal(cow: SampleCow, today: CivilDate): Animal {
  const { id, name, tag, breed, motherId = null } = cow;
  const bornOn = addDays(today, -cow.ageInDays);
  return { id, name, tag, breed, motherId, bornOn, sex: 'female', photo: null };
}

function toSoldCalf(
  mother: SampleCow,
  { calf, on, calfId }: SampleCalving & { on: CivilDate; calfId: string },
): Animal {
  return {
    id: calfId,
    name: calf.sex === 'male' ? `Bezerro da ${mother.name}` : `Bezerra da ${mother.name}`,
    tag: '',
    breed: mother.breed,
    sex: calf.sex,
    bornOn: on,
    motherId: mother.id,
    photo: null,
  };
}

function withIds(event: EventWithoutIds, animalId: string): HerdEvent {
  return { ...event, id: `${animalId}-${event.type}-${event.date}`, animalId } as HerdEvent;
}
