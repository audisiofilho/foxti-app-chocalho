// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { isCivilDate } from '../civil-date';
import type { CivilDate } from '../civil-date';

/** Confere um pedaço do arquivo e devolve com o tipo certo, ou aponta onde ele está estragado. */
export type Decoder<Value> = (input: unknown, path: string) => Value;

export class DamagedDataError extends Error {
  constructor(readonly path: string) {
    super(`Há um dado estragado em ${path}.`);
    this.name = 'DamagedDataError';
  }
}

export const text: Decoder<string> = (input, path) =>
  typeof input === 'string' ? input : fail(path);

export const number: Decoder<number> = (input, path) =>
  typeof input === 'number' && Number.isFinite(input) ? input : fail(path);

export const flag: Decoder<boolean> = (input, path) =>
  typeof input === 'boolean' ? input : fail(path);

export const civilDate: Decoder<CivilDate> = (input, path) =>
  typeof input === 'string' && isCivilDate(input) ? input : fail(path);

export function nullable<Value>(decode: Decoder<Value>): Decoder<Value | null> {
  return (input, path) => (input === null ? null : decode(input, path));
}

export function oneOf<const Option extends string | number>(
  options: readonly Option[],
): Decoder<Option> {
  return (input, path) => options.find((option) => option === input) ?? fail(path);
}

export function listOf<Item>(decode: Decoder<Item>): Decoder<Item[]> {
  return (input, path) =>
    Array.isArray(input)
      ? input.map((item, index) => decode(item, `${path}[${index}]`))
      : fail(path);
}

/** Campo desconhecido é ignorado. Campo que falta é erro. */
export function shape<Value extends object>(decoders: {
  [Key in keyof Value]: Decoder<Value[Key]>;
}): Decoder<Value> {
  return (input, path) => {
    const record = asRecord(input, path);
    const entries = Object.entries<Decoder<unknown>>(decoders).map(([key, decode]) => [
      key,
      decode(record[key], `${path}.${key}`),
    ]);
    return Object.fromEntries(entries) as Value;
  };
}

export function asRecord(input: unknown, path: string): Record<string, unknown> {
  return typeof input === 'object' && input !== null && !Array.isArray(input)
    ? (input as Record<string, unknown>)
    : fail(path);
}

function fail(path: string): never {
  throw new DamagedDataError(path);
}
