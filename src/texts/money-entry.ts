// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { formatNumber } from './quantities';

const CENTS_PER_REAL = 100;
const BRAZILIAN_NUMBER = /^\d{1,3}(\.\d{3})*(,\d{1,2})?$|^\d+(,\d{1,2})?$/;
/** Teclado de celular às vezes só tem ponto: "2.35" é dois reais e trinta e cinco. */
const DOT_AS_DECIMAL = /^\d+\.\d{1,2}$/;

/** Lê "2.500", "2500,00" ou "2,35" em centavos. Nulo quando não é um valor. */
export function parseMoney(text: string): number | null {
  const typed = text.replace(/R\$|\s/g, '');
  if (DOT_AS_DECIMAL.test(typed)) return Math.round(Number(typed) * CENTS_PER_REAL);
  if (!BRAZILIAN_NUMBER.test(typed)) return null;
  return Math.round(Number(typed.replace(/\./g, '').replace(',', '.')) * CENTS_PER_REAL);
}

export function writeMoney(cents: number): string {
  return formatNumber(cents / CENTS_PER_REAL, 2);
}
