// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

/** Teclas do curral. O valor digitado fica em texto até a vaca seguinte. */
export type LitersKey = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | ',' | 'erase';

export const DECILITERS_PER_LITER = 10;

const MAX_WHOLE_DIGITS = 2;
/** Acima disso, em uma ordenha só, quase sempre faltou a vírgula. */
const IMPLAUSIBLE_DECILITERS = 400;

/**
 * Nenhuma vaca dá 100 litros em uma ordenha. Por isso o terceiro número já é o décimo: quem digita
 * 1, 2 e 5 com a mão suja vê 12,5 sem procurar a vírgula.
 */
export function pressKey(entry: string, key: LitersKey): string {
  if (key === 'erase') return eraseLast(entry);
  if (key === ',') return startDecimal(entry);
  const [whole = '', decimal] = entry.split(',');
  if (decimal !== undefined) return `${whole},${key}`;
  if (whole === '0') return key === '0' ? '0' : key;
  return whole.length < MAX_WHOLE_DIGITS ? `${whole}${key}` : `${whole},${key}`;
}

/** Nulo enquanto não há número. */
export function readEntry(entry: string): number | null {
  if (entry === '') return null;
  return Math.round(Number(entry.replace(',', '.')) * DECILITERS_PER_LITER);
}

export function writeEntry(deciliters: number): string {
  return String(deciliters / DECILITERS_PER_LITER).replace('.', ',');
}

/** Se alguém digitou 75 no lugar de 7,5, devolve 7,5. Nulo quando o valor é possível. */
export function suggestPlausible(deciliters: number): number | null {
  return deciliters > IMPLAUSIBLE_DECILITERS ? Math.round(deciliters / DECILITERS_PER_LITER) : null;
}

function startDecimal(entry: string): string {
  if (entry.includes(',')) return entry;
  return entry === '' ? '0,' : `${entry},`;
}

/** Apagar o décimo leva a vírgula junto: ninguém quer ficar com "12," na tela. */
function eraseLast(entry: string): string {
  const shorter = entry.slice(0, -1);
  return shorter.endsWith(',') ? shorter.slice(0, -1) : shorter;
}
