// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { TaskDecision } from '../agenda/task';
import type { Point } from '../farm-brand/farm-brand';
import type { Animal } from '../herd/animal';
import { BREEDS } from '../herd/breed';
import type { FarmSettings, ReminderSettings } from '../herd/farm-settings';
import { HERD_EVENT_TYPES } from '../herd/herd-event';
import type { CalfAtBirth, HerdEvent, HerdEventType } from '../herd/herd-event';
import type { HerdNotebook } from '../herd/herd-notebook';
import type { HerdRules } from '../herd/herd-rules';
import { TURNS } from '../milk/milking';
import type { MilkYield, Milking } from '../milk/milking';
import type { MilkPrice } from '../numbers/daily-milk';
import { asRecord, civilDate, flag, listOf, nullable, number, oneOf, shape, text } from './decoder';
import type { Decoder } from './decoder';

const SEXES = ['female', 'male'] as const;
const PERIODS = ['morning', 'afternoon'] as const;

const animal = shape<Animal>({
  id: text,
  name: text,
  tag: text,
  breed: oneOf(BREEDS),
  sex: oneOf(SEXES),
  bornOn: nullable(civilDate),
  motherId: nullable(text),
  photo: nullable(text),
});

type EventOf<Type extends HerdEventType> = Extract<HerdEvent, { type: Type }>;
type EventDecoders = { [Type in HerdEventType]: Decoder<EventOf<Type>> };

const base = { id: text, animalId: text, date: civilDate };

const eventDecoders: EventDecoders = {
  calving: shape<EventOf<'calving'>>({
    ...base,
    type: oneOf(['calving']),
    calves: listOf(shape<CalfAtBirth>({ sex: oneOf(SEXES), animalId: nullable(text) })),
  }),
  heat: shape<EventOf<'heat'>>({ ...base, type: oneOf(['heat']), period: oneOf(PERIODS) }),
  insemination: shape<EventOf<'insemination'>>({
    ...base,
    type: oneOf(['insemination']),
    sire: text,
  }),
  mating: shape<EventOf<'mating'>>({ ...base, type: oneOf(['mating']), sire: text }),
  pregnancyCheck: shape<EventOf<'pregnancyCheck'>>({
    ...base,
    type: oneOf(['pregnancyCheck']),
    result: oneOf(['pregnant', 'empty']),
    estimatedGestationDays: nullable(number),
  }),
  dryOff: shape<EventOf<'dryOff'>>({ ...base, type: oneOf(['dryOff']) }),
  vaccination: shape<EventOf<'vaccination'>>({
    ...base,
    type: oneOf(['vaccination']),
    vaccine: oneOf(['brucellosis', 'other']),
    name: text,
    nextDoseOn: nullable(civilDate),
  }),
  treatment: shape<EventOf<'treatment'>>({
    ...base,
    type: oneOf(['treatment']),
    medicine: text,
    withdrawalDays: number,
  }),
  weaning: shape<EventOf<'weaning'>>({ ...base, type: oneOf(['weaning']) }),
  sale: shape<EventOf<'sale'>>({
    ...base,
    type: oneOf(['sale']),
    priceInCents: nullable(number),
  }),
  death: shape<EventOf<'death'>>({ ...base, type: oneOf(['death']), cause: text }),
};

const event: Decoder<HerdEvent> = (input, path) => {
  const type = oneOf(HERD_EVENT_TYPES)(asRecord(input, path).type, `${path}.type`);
  return eventDecoders[type](input, path);
};

const rules = shape<HerdRules>({
  gestationDays: shape<HerdRules['gestationDays']>({
    girolando: number,
    holstein: number,
    jersey: number,
    gir: number,
    guzerat: number,
    sindhi: number,
    brownSwiss: number,
    other: number,
  }),
  dryPeriodDays: number,
  restDaysAfterCalving: number,
  pregnancyCheckDays: number,
  colostrumDays: number,
  weaningDays: number,
});

const settings = shape<FarmSettings>({
  farmName: text,
  brand: listOf(listOf(shape<Point>({ x: number, y: number }))),
  milkingsPerDay: oneOf([1, 2, 3]),
  milkPrices: listOf(shape<MilkPrice>({ since: civilDate, centsPerLiter: number })),
  rules,
  reminder: shape<ReminderSettings>({ isOn: flag, hour: number, minute: number }),
  theme: oneOf(['system', 'light', 'dark']),
  isSample: flag,
});

const milking = shape<Milking>({
  date: civilDate,
  turn: oneOf(TURNS),
  yields: listOf(
    shape<MilkYield>({
      animalId: text,
      deciliters: number,
      destination: oneOf(['tank', 'discard']),
    }),
  ),
  skippedIds: listOf(text),
});

export const notebookDecoder = shape<HerdNotebook>({
  settings,
  animals: listOf(animal),
  events: listOf(event),
  decisions: listOf(shape<TaskDecision>({ taskId: text, postponedTo: nullable(civilDate) })),
  milkings: listOf(milking),
});
