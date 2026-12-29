// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';

import { fitToFrame, forgeStroke, pathOf } from './farm-brand';
import type { Point } from './farm-brand';

const circle = (openDegrees: number): Point[] =>
  Array.from({ length: 60 }, (_, index) => {
    const angle = ((index / 59) * (360 - openDegrees) * Math.PI) / 180;
    return { x: 50 + 30 * Math.cos(angle), y: 50 + 30 * Math.sin(angle) };
  });

describe('ferro da fazenda', () => {
  it('tira o tremor da mão de um traço reto', () => {
    const shaky = Array.from({ length: 40 }, (_, index) => ({ x: index * 2, y: index % 2 }));
    expect(forgeStroke(shaky)).toEqual([shaky[0], shaky.at(-1)]);
  });

  it('mantém a quina de quem mudou de direção', () => {
    const hook = [
      { x: 0, y: 0 },
      { x: 25, y: 0 },
      { x: 50, y: 0 },
      { x: 50, y: 25 },
      { x: 50, y: 50 },
    ];
    expect(forgeStroke(hook)).toEqual([
      { x: 0, y: 0 },
      { x: 50, y: 0 },
      { x: 50, y: 50 },
    ]);
  });

  it('fecha a volta que quase fechou e respeita a que ficou aberta', () => {
    const almostClosed = forgeStroke(circle(10));
    expect(almostClosed.at(-1)).toEqual(almostClosed[0]);
    const hook = forgeStroke(circle(90));
    expect(hook.at(-1)).not.toEqual(hook[0]);
  });

  it('centraliza e aumenta o desenho pequeno sem deformar', () => {
    const tiny = [
      [
        { x: 10, y: 10 },
        { x: 20, y: 15 },
      ],
    ];
    expect(fitToFrame(tiny)).toEqual([
      [
        { x: 10, y: 30 },
        { x: 90, y: 70 },
      ],
    ]);
  });

  it('escreve um caminho que começa e termina nos pontos do traço', () => {
    const path = pathOf([
      { x: 10, y: 10 },
      { x: 50, y: 20 },
      { x: 90, y: 10 },
    ]);
    expect(path.startsWith('M10 10C')).toBe(true);
    expect(path.endsWith('90 10')).toBe(true);
    expect(pathOf([])).toBe('');
  });

  it('desenha um toque só como um ponto', () => {
    expect(pathOf(forgeStroke([{ x: 50, y: 50 }]))).toBe('M50 50h0.01');
  });
});
