// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

const RADIX = 36;
const RANDOM_LENGTH = 8;

/** Único dentro do caderno de uma fazenda: a hora em milissegundos mais um sorteio. */
export function createId(): string {
  const random = Math.random()
    .toString(RADIX)
    .slice(2, 2 + RANDOM_LENGTH);
  return `${Date.now().toString(RADIX)}${random}`;
}
