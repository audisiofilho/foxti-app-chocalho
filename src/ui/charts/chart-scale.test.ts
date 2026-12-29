// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';

import { axisTicks, indexAt } from './chart-scale';

describe('eixo do gráfico', () => {
  it('usa marcas redondas que passam do maior valor', () => {
    expect(axisTicks(148)).toEqual([0, 50, 100, 150]);
    expect(axisTicks(22.4)).toEqual([0, 10, 20, 30]);
    expect(axisTicks(6)).toEqual([0, 2, 4, 6]);
  });

  it('não quebra sem leite nenhum', () => {
    expect(axisTicks(0)).toEqual([0, 1]);
  });
});

describe('toque no gráfico', () => {
  it('acha o item debaixo do dedo, mesmo fora da borda', () => {
    expect(indexAt(0, 300, 30)).toBe(0);
    expect(indexAt(155, 300, 30)).toBe(15);
    expect(indexAt(999, 300, 30)).toBe(29);
    expect(indexAt(-5, 300, 30)).toBe(0);
  });
});
