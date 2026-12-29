// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';

import { parseMoney, writeMoney } from './money-entry';

describe('valor digitado', () => {
  it('entende o jeito brasileiro de escrever dinheiro', () => {
    expect(parseMoney('2.500')).toBe(250_000);
    expect(parseMoney('2500')).toBe(250_000);
    expect(parseMoney('R$ 1.234,56')).toBe(123_456);
    expect(parseMoney('2,3')).toBe(230);
  });

  it('entende o ponto do teclado do celular como vírgula', () => {
    expect(parseMoney('2.35')).toBe(235);
  });

  it('recusa o que não é valor em vez de adivinhar', () => {
    expect(parseMoney('dois mil')).toBeNull();
    expect(parseMoney('1,2,3')).toBeNull();
    expect(parseMoney('')).toBeNull();
  });

  it('escreve de volta o que leu', () => {
    expect(writeMoney(123_456)).toBe('1.234,56');
  });
});
