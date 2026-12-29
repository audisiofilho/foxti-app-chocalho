// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { Breed } from '@/domain/herd/breed';

/** Todos os prazos são em dias antes de hoje, para a história andar junto com o calendário. */
export interface SampleCalving {
  daysAgo: number;
  /** Fêmea com nome de uma do rebanho é filha dela. As outras crias foram vendidas. */
  calf: { sex: 'male' } | { sex: 'female'; staysAs?: string };
}

export interface SampleCow {
  id: string;
  name: string;
  tag: string;
  breed: Breed;
  ageInDays: number;
  motherId?: string;
  /** Litros por dia no melhor momento da lactação. */
  peakLiters: number;
  /** Do parto mais antigo ao mais novo. */
  calvings: SampleCalving[];
  /** Cobertura que ainda vale hoje. */
  breeding?: { daysAgo: number; method: 'insemination' | 'mating'; isChecked: boolean };
  dryOffDaysAgo?: number;
  heats?: { daysAgo: number; period: 'morning' | 'afternoon' }[];
  treatments?: { daysAgo: number; medicine: string; withdrawalDays: number }[];
  weanedAtDays?: number;
  isBrucellosisVaccinated?: boolean;
}

const male = { sex: 'male' } as const;
const female = { sex: 'female' } as const;

export const SAMPLE_COWS: readonly SampleCow[] = [
  {
    id: 'mimosa',
    name: 'Mimosa',
    tag: '118',
    breed: 'girolando',
    ageInDays: 2240,
    peakLiters: 24.5,
    calvings: [
      { daysAgo: 862, calf: female },
      { daysAgo: 474, calf: male },
      { daysAgo: 88, calf: male },
    ],
    breeding: { daysAgo: 21, method: 'insemination', isChecked: false },
    treatments: [{ daysAgo: 401, medicine: 'Pomada para mastite', withdrawalDays: 4 }],
  },
  {
    id: 'estrela',
    name: 'Estrela',
    tag: '104',
    breed: 'girolando',
    ageInDays: 2650,
    peakLiters: 21,
    calvings: [
      { daysAgo: 955, calf: male },
      { daysAgo: 561, calf: { sex: 'female', staysAs: 'sabia' } },
      { daysAgo: 163, calf: { sex: 'female', staysAs: 'cajuina' } },
    ],
    breeding: { daysAgo: 78, method: 'insemination', isChecked: true },
  },
  {
    id: 'pintada',
    name: 'Pintada',
    tag: '97',
    breed: 'gir',
    ageInDays: 3310,
    peakLiters: 14.5,
    calvings: [
      { daysAgo: 1104, calf: female },
      { daysAgo: 706, calf: { sex: 'female', staysAs: 'lua' } },
      { daysAgo: 315, calf: male },
    ],
    breeding: { daysAgo: 229, method: 'mating', isChecked: true },
  },
  {
    id: 'boneca',
    name: 'Boneca',
    tag: '121',
    breed: 'jersey',
    ageInDays: 1880,
    peakLiters: 18.5,
    calvings: [
      { daysAgo: 812, calf: male },
      { daysAgo: 431, calf: female },
      { daysAgo: 62, calf: { sex: 'female', staysAs: 'flor' } },
    ],
    treatments: [{ daysAgo: 2, medicine: 'Pomada para mastite', withdrawalDays: 4 }],
  },
  {
    id: 'jurema',
    name: 'Jurema',
    tag: '88',
    breed: 'girolando',
    ageInDays: 3590,
    peakLiters: 19,
    calvings: [
      { daysAgo: 1190, calf: female },
      { daysAgo: 798, calf: male },
      { daysAgo: 402, calf: female },
      { daysAgo: 3, calf: { sex: 'female', staysAs: 'garoa' } },
    ],
  },
  {
    id: 'fartura',
    name: 'Fartura',
    tag: '92',
    breed: 'holstein',
    ageInDays: 2980,
    peakLiters: 27,
    calvings: [
      { daysAgo: 1010, calf: male },
      { daysAgo: 585, calf: male },
      { daysAgo: 142, calf: female },
    ],
    breeding: { daysAgo: 62, method: 'insemination', isChecked: false },
  },
  {
    id: 'rainha',
    name: 'Rainha',
    tag: '101',
    breed: 'girolando',
    ageInDays: 2720,
    peakLiters: 20.5,
    calvings: [
      { daysAgo: 1009, calf: female },
      { daysAgo: 606, calf: male },
      { daysAgo: 205, calf: female },
    ],
    heats: [{ daysAgo: 1, period: 'afternoon' }],
  },
  {
    id: 'cigana',
    name: 'Cigana',
    tag: '110',
    breed: 'girolando',
    ageInDays: 2410,
    peakLiters: 17.5,
    calvings: [
      { daysAgo: 838, calf: male },
      { daysAgo: 420, calf: female },
      { daysAgo: 38, calf: male },
    ],
  },
  {
    id: 'morena',
    name: 'Morena',
    tag: '115',
    breed: 'jersey',
    ageInDays: 2290,
    peakLiters: 17,
    calvings: [
      { daysAgo: 1040, calf: female },
      { daysAgo: 661, calf: male },
      { daysAgo: 288, calf: female },
    ],
    breeding: { daysAgo: 214, method: 'insemination', isChecked: true },
  },
  {
    id: 'faceira',
    name: 'Faceira',
    tag: '126',
    breed: 'girolando',
    ageInDays: 1120,
    peakLiters: 15.5,
    calvings: [{ daysAgo: 47, calf: male }],
  },
  {
    id: 'andorinha',
    name: 'Andorinha',
    tag: '99',
    breed: 'girolando',
    ageInDays: 2870,
    peakLiters: 19.5,
    calvings: [
      { daysAgo: 1015, calf: male },
      { daysAgo: 622, calf: male },
      { daysAgo: 236, calf: female },
    ],
    breeding: { daysAgo: 151, method: 'insemination', isChecked: true },
    treatments: [{ daysAgo: 120, medicine: 'Pomada para mastite', withdrawalDays: 4 }],
  },
  {
    id: 'veneza',
    name: 'Veneza',
    tag: '107',
    breed: 'holstein',
    ageInDays: 2510,
    peakLiters: 25,
    calvings: [
      { daysAgo: 990, calf: female },
      { daysAgo: 562, calf: male },
      { daysAgo: 231, calf: male },
    ],
    heats: [
      { daysAgo: 59, period: 'morning' },
      { daysAgo: 38, period: 'morning' },
    ],
  },
  {
    id: 'serena',
    name: 'Serena',
    tag: '112',
    breed: 'girolando',
    ageInDays: 2360,
    peakLiters: 18,
    calvings: [
      { daysAgo: 870, calf: male },
      { daysAgo: 483, calf: female },
      { daysAgo: 104, calf: male },
    ],
    breeding: { daysAgo: 36, method: 'insemination', isChecked: false },
  },
  {
    id: 'grauna',
    name: 'Graúna',
    tag: '123',
    breed: 'girolando',
    ageInDays: 1690,
    peakLiters: 16.5,
    calvings: [
      { daysAgo: 575, calf: female },
      { daysAgo: 189, calf: male },
    ],
    breeding: { daysAgo: 104, method: 'mating', isChecked: true },
  },
  {
    id: 'baronesa',
    name: 'Baronesa',
    tag: '85',
    breed: 'girolando',
    ageInDays: 3720,
    peakLiters: 18.5,
    calvings: [
      { daysAgo: 1160, calf: male },
      { daysAgo: 765, calf: female },
      { daysAgo: 372, calf: male },
    ],
    breeding: { daysAgo: 286, method: 'insemination', isChecked: true },
    dryOffDaysAgo: 60,
  },
  {
    id: 'perola',
    name: 'Pérola',
    tag: '94',
    breed: 'jersey',
    ageInDays: 2930,
    peakLiters: 16.5,
    calvings: [
      { daysAgo: 1098, calf: female },
      { daysAgo: 716, calf: male },
      { daysAgo: 346, calf: female },
    ],
    breeding: { daysAgo: 275, method: 'insemination', isChecked: true },
    dryOffDaysAgo: 55,
  },
  {
    id: 'asa-branca',
    name: 'Asa Branca',
    tag: '90',
    breed: 'gir',
    ageInDays: 3050,
    peakLiters: 13.5,
    calvings: [
      { daysAgo: 1120, calf: male },
      { daysAgo: 724, calf: female },
      { daysAgo: 338, calf: male },
    ],
    breeding: { daysAgo: 246, method: 'mating', isChecked: true },
    dryOffDaysAgo: 18,
  },
  {
    id: 'lua',
    name: 'Lua',
    tag: '131',
    breed: 'girolando',
    ageInDays: 706,
    motherId: 'pintada',
    peakLiters: 0,
    calvings: [],
    breeding: { daysAgo: 198, method: 'mating', isChecked: true },
    weanedAtDays: 64,
    isBrucellosisVaccinated: true,
  },
  {
    id: 'sabia',
    name: 'Sabiá',
    tag: '134',
    breed: 'girolando',
    ageInDays: 561,
    motherId: 'estrela',
    peakLiters: 0,
    calvings: [],
    heats: [{ daysAgo: 17, period: 'morning' }],
    weanedAtDays: 61,
    isBrucellosisVaccinated: true,
  },
  {
    id: 'cajuina',
    name: 'Cajuína',
    tag: '139',
    breed: 'girolando',
    ageInDays: 163,
    motherId: 'estrela',
    peakLiters: 0,
    calvings: [],
    weanedAtDays: 63,
  },
  {
    id: 'flor',
    name: 'Flor',
    tag: '141',
    breed: 'jersey',
    ageInDays: 62,
    motherId: 'boneca',
    peakLiters: 0,
    calvings: [],
  },
  {
    id: 'garoa',
    name: 'Garoa',
    tag: '',
    breed: 'girolando',
    ageInDays: 3,
    motherId: 'jurema',
    peakLiters: 0,
    calvings: [],
  },
];
