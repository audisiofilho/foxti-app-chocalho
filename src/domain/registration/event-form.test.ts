// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';

import { buildAnimal, buildEvent, day } from '@/testing/herd-builders';

import { tasksBornFrom } from '../agenda/consequences';
import { NEW_FARM_SETTINGS } from '../herd/farm-settings';
import type { HerdNotebook } from '../herd/herd-notebook';
import { overviewOf } from '../herd/herd-overview';
import { applyChange } from '../herd/notebook-change';
import { startMilking } from '../milk/milking';
import { redatedCalving, removalOfAnimal, removalOfEvent } from './correction';
import { EMPTY_CALF, changeFromForm, emptyForm, formOf, missingAnswer } from './event-form';

const today = day('2026-06-10');
const mimosa = buildAnimal();
const origin = { id: 'novo', animal: mimosa, date: today, needsGestationEstimate: false };
const form = emptyForm('morning');

const createIds = () => {
  let sequence = 0;
  return () => `cria-${++sequence}`;
};

const notebook: HerdNotebook = {
  settings: NEW_FARM_SETTINGS,
  animals: [mimosa],
  events: [buildEvent('calving', '2026-01-01')],
  decisions: [],
  milkings: [],
};

describe('perguntas do registro', () => {
  it('só cobra o que aquele acontecimento precisa', () => {
    expect(missingAnswer('dryOff', form)).toBeNull();
    expect(missingAnswer('pregnancyCheck', form)).toBe('checkResult');
    expect(missingAnswer('calving', form)).toBe('calfSex');
    expect(missingAnswer('vaccination', form)).toBe('vaccineName');
    expect(missingAnswer('vaccination', { ...form, vaccine: 'brucellosis' })).toBeNull();
  });

  it('não deixa anotar remédio sem dizer a carência, mesmo que seja zero', () => {
    expect(missingAnswer('treatment', form)).toBe('withdrawalDays');
    expect(missingAnswer('treatment', { ...form, withdrawalDays: 0 })).toBeNull();
  });

  it('volta com as mesmas respostas na hora de corrigir', () => {
    const answers = { ...form, vaccineName: 'Raiva', nextDoseInDays: 365 };
    const [event] = changeFromForm('vaccination', answers, origin, createIds()).events ?? [];
    expect(event && formOf(event, 'morning')).toEqual(answers);
  });
});

describe('parto', () => {
  const twins = {
    ...form,
    calves: [
      { ...EMPTY_CALF, sex: 'female' as const, name: ' Garoa ' },
      { ...EMPTY_CALF, sex: 'male' as const, isAlive: false },
    ],
  };
  const change = changeFromForm('calving', twins, origin, createIds());

  it('cadastra a cria viva com a raça e o nome da mãe no lugar certo', () => {
    expect(change.animals).toEqual([
      expect.objectContaining({
        id: 'cria-1',
        name: 'Garoa',
        bornOn: today,
        motherId: 'mimosa',
        breed: mimosa.breed,
      }),
    ]);
    expect(change.events?.[0]).toMatchObject({
      calves: [
        { sex: 'female', animalId: 'cria-1' },
        { sex: 'male', animalId: null },
      ],
    });
  });

  it('corrige o nascimento da cria junto com o dia do parto', () => {
    const after = applyChange(notebook, change);
    const calving = after.events.at(-1);
    if (!calving) throw new Error('O parto não foi anotado.');
    const redated = applyChange(after, redatedCalving(calving, day('2026-06-08'), after));
    expect(redated.animals.at(-1)?.bornOn).toBe('2026-06-08');
  });

  it('apaga a cria e a história dela quando o parto é apagado', () => {
    const weaning = buildEvent('weaning', '2026-06-10', { animalId: 'cria-1' });
    const after = applyChange(applyChange(notebook, change), { events: [weaning] });
    const calving = after.events.find(({ id }) => id === 'novo');
    if (!calving) throw new Error('O parto não foi anotado.');
    expect(applyChange(after, removalOfEvent(calving, after))).toEqual(notebook);
  });
});

describe('toque', () => {
  it('usa os meses ditos pelo veterinário só quando falta a cobertura', () => {
    const pregnant = { ...form, checkResult: 'pregnant' as const, gestationMonths: 4 };
    const estimateWhen = (needsGestationEstimate: boolean) =>
      changeFromForm('pregnancyCheck', pregnant, { ...origin, needsGestationEstimate }, createIds())
        .events?.[0];
    expect(estimateWhen(true)).toMatchObject({ estimatedGestationDays: 120 });
    expect(estimateWhen(false)).toMatchObject({ estimatedGestationDays: null });
  });
});

describe('avisos que nascem do registro', () => {
  it('mostra o que a inseminação vai fazer o chocalho avisar', () => {
    const { tasks } = overviewOf(notebook, today);
    const change = changeFromForm('insemination', form, origin, createIds());
    const born = tasksBornFrom(change, notebook, tasks, today);
    expect(born.map(({ kind }) => kind)).toEqual([
      'watchHeat',
      'pregnancyCheck',
      'dryOff',
      'calving',
    ]);
  });
});

describe('cadastro errado', () => {
  it('some do caderno sem deixar rastro nas ordenhas nem nas crias', () => {
    const milking = {
      ...startMilking(today, 'morning'),
      yields: [{ animalId: 'mimosa', deciliters: 100, destination: 'tank' as const }],
    };
    const daughter = buildAnimal({ id: 'garoa', motherId: 'mimosa' });
    const full = { ...notebook, animals: [mimosa, daughter], milkings: [milking] };
    const after = applyChange(full, removalOfAnimal('mimosa', full));
    expect(after.animals).toEqual([{ ...daughter, motherId: null }]);
    expect(after.events).toEqual([]);
    expect(after.milkings[0]?.yields).toEqual([]);
  });
});
