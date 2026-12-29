// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

const TICK_STEPS = [1, 2, 2.5, 5, 10];
const DESIRED_INTERVALS = 3;

/** Marcas redondas do eixo, do zero até acima do maior valor: 0, 50, 100, 150. */
export function axisTicks(largest: number): number[] {
  if (largest <= 0) return [0, 1];
  const roughStep = largest / DESIRED_INTERVALS;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const factor = TICK_STEPS.find((step) => step * magnitude >= roughStep) ?? 10;
  const step = factor * magnitude;
  const count = Math.ceil(largest / step);
  return Array.from({ length: count + 1 }, (_, index) => index * step);
}

/** Qual item está embaixo do dedo. */
export function indexAt(position: number, width: number, count: number): number {
  const slot = Math.floor((position / Math.max(width, 1)) * count);
  return Math.min(count - 1, Math.max(0, slot));
}
