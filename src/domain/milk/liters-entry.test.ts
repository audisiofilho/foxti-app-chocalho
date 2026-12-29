// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';

import { pressKey, readEntry, suggestPlausible, writeEntry } from './liters-entry';
import type { LitersKey } from './liters-entry';

const type = (...keys: LitersKey[]) => keys.reduce(pressKey, '');

describe('teclado de litros', () => {
  it('entende litros inteiros e com vírgula', () => {
    expect(readEntry(type('8'))).toBe(80);
    expect(readEntry(type('1', '2'))).toBe(120);
    expect(readEntry(type('7', ',', '5'))).toBe(75);
    expect(readEntry(type(',', '8'))).toBe(8);
  });

  it('põe a vírgula sozinho no terceiro número', () => {
    expect(type('1', '2', '5')).toBe('12,5');
  });

  it('troca o décimo em vez de aceitar dois', () => {
    expect(type('1', '2', '5', '8')).toBe('12,8');
  });

  it('não deixa zero sobrando na frente', () => {
    expect(type('0', '9')).toBe('9');
    expect(type('0', '0')).toBe('0');
  });

  it('apaga o décimo junto com a vírgula, sem deixar vírgula solta', () => {
    expect(type('1', '2', '5', 'erase')).toBe('12');
    expect(type('7', ',', 'erase')).toBe('7');
    expect(type('7', 'erase')).toBe('');
    expect(type('erase')).toBe('');
  });

  it('não vira número enquanto nada foi digitado', () => {
    expect(readEntry('')).toBeNull();
    expect(readEntry(type('0'))).toBe(0);
  });

  it('volta a escrever o valor guardado para corrigir', () => {
    expect(writeEntry(125)).toBe('12,5');
    expect(writeEntry(120)).toBe('12');
  });

  it('desconfia de 75 litros e sugere 7,5', () => {
    expect(suggestPlausible(750)).toBe(75);
    expect(suggestPlausible(400)).toBeNull();
  });
});
