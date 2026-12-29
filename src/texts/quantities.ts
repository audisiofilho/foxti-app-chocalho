// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { DECILITERS_PER_LITER } from '@/domain/milk/liters-entry';

const CENTS_PER_REAL = 100;

/** "1 vaca", "3 vacas". */
export function countOf(count: number, one: string, many: string): string {
  return `${formatNumber(count)} ${count === 1 ? one : many}`;
}

/** Número com ponto no milhar e vírgula no decimal. */
export function formatNumber(value: number, decimalPlaces = 0): string {
  const [whole = '0', decimal] = Math.abs(value).toFixed(decimalPlaces).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+$)/g, '.');
  const text = decimal === undefined ? grouped : `${grouped},${decimal}`;
  return value < 0 ? `-${text}` : text;
}

/** "12,5": sempre com o décimo, para os números alinharem na lista. */
export function litersNumber(deciliters: number): string {
  return formatNumber(deciliters / DECILITERS_PER_LITER, 1);
}

/** "12,5 litros", "1 litro", "8 litros": na frase, o décimo zero some. */
export function litersText(deciliters: number): string {
  const isWhole = deciliters % DECILITERS_PER_LITER === 0;
  const number = formatNumber(deciliters / DECILITERS_PER_LITER, isWhole ? 0 : 1);
  return `${number} ${deciliters === DECILITERS_PER_LITER ? 'litro' : 'litros'}`;
}

export function money(cents: number): string {
  return `R$ ${formatNumber(cents / CENTS_PER_REAL, 2)}`;
}

/** Sem centavos, para número grande lido de longe. */
export function roundMoney(cents: number): string {
  return `R$ ${formatNumber(Math.round(cents / CENTS_PER_REAL))}`;
}

/** "Boneca", "Boneca e Jurema", "Boneca, Jurema e Lua". */
export function listOf(names: readonly string[]): string {
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} e ${names.at(-1)}`;
}
