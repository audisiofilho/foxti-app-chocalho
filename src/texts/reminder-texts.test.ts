// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';

import type { Task } from '@/domain/agenda/task';
import { day } from '@/testing/herd-builders';

import { reminderText } from './reminder-texts';

const task = (kind: Task['kind'], animalId: string, vaccine: string | null = null): Task => ({
  id: `${kind}:${animalId}`,
  kind,
  animalId,
  vaccine,
  startsOn: day('2026-06-10'),
  dueOn: day('2026-06-10'),
  expires: false,
});

describe('texto do toque no celular', () => {
  const textOf = (...tasks: Task[]) => reminderText({ tasks }, (animalId) => animalId);

  it('diz o que fazer e com quem', () => {
    expect(
      textOf(task('dryOff', 'Pintada'), task('dryOff', 'Lua'), task('calving', 'Pérola')),
    ).toEqual({
      title: '2 coisas para fazer no curral',
      body: 'Secar: Pintada e Lua. Parto previsto: Pérola',
    });
  });

  it('conta os animais em vez de listar o rebanho inteiro', () => {
    const herd = ['a', 'b', 'c', 'd'].map((id) => task('booster', id, 'Raiva'));
    expect(textOf(...herd)).toEqual({
      title: '1 coisa para fazer no curral',
      body: 'Repetir a vacina Raiva: 4 animais',
    });
  });
});
