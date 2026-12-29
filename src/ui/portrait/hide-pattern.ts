// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { pathOf } from '@/domain/farm-brand/farm-brand';
import type { Point } from '@/domain/farm-brand/farm-brand';
import type { Breed } from '@/domain/herd/breed';
import { createRandom } from '@/domain/repeatable-random';

export interface HidePattern {
  base: string;
  patches: { path: string; color: string }[];
}

interface Coat {
  base: string;
  patch: string;
  patchCount: number;
  /** Raio da mancha, em relação à altura do quadro. */
  patchSize: number;
}

const COATS: Readonly<Record<Breed, readonly Coat[]>> = {
  girolando: [
    { base: '#F4EFE9', patch: '#33241F', patchCount: 4, patchSize: 0.42 },
    { base: '#6E3F28', patch: '#EFE6DC', patchCount: 3, patchSize: 0.3 },
    { base: '#2E2320', patch: '#F0E9E2', patchCount: 3, patchSize: 0.26 },
    { base: '#F4EFE9', patch: '#8A4B2C', patchCount: 5, patchSize: 0.34 },
  ],
  holstein: [{ base: '#F7F6F3', patch: '#1E1F26', patchCount: 4, patchSize: 0.46 }],
  jersey: [
    { base: '#B9824F', patch: '#9A6538', patchCount: 2, patchSize: 0.6 },
    { base: '#A8703F', patch: '#855127', patchCount: 2, patchSize: 0.55 },
  ],
  gir: [
    { base: '#EFE4DA', patch: '#96452A', patchCount: 22, patchSize: 0.1 },
    { base: '#96452A', patch: '#EBDCCF', patchCount: 18, patchSize: 0.09 },
  ],
  guzerat: [{ base: '#A3A4A8', patch: '#6B6D75', patchCount: 3, patchSize: 0.5 }],
  sindhi: [{ base: '#8B3A22', patch: '#74301C', patchCount: 2, patchSize: 0.6 }],
  brownSwiss: [{ base: '#94877A', patch: '#776B60', patchCount: 2, patchSize: 0.6 }],
  other: [
    { base: '#A9714A', patch: '#F0E6DB', patchCount: 4, patchSize: 0.3 },
    { base: '#3B2E2A', patch: '#8B5A3C', patchCount: 4, patchSize: 0.34 },
  ],
};

const POINTS_PER_PATCH = 9;
const HASH_FACTOR = 31;

/** Couro inventado para quem não tem foto: a mesma vaca tem sempre as mesmas manchas. */
export function createHide(
  animalId: string,
  breed: Breed,
  width: number,
  height: number,
): HidePattern {
  const random = createRandom(hashOf(animalId));
  const coats = COATS[breed];
  const coat = coats[Math.floor(random() * coats.length)] ?? coats[0];
  if (coat === undefined) return { base: '#A9714A', patches: [] };
  const patchCount = Math.round(coat.patchCount * Math.max(1, width / height));
  const patches = Array.from({ length: patchCount }, () => {
    const center = { x: random() * width, y: random() * height };
    const size = coat.patchSize * height * (0.65 + random() * 0.7);
    return { path: pathOf(blobAround(center, size, random)), color: coat.patch };
  });
  return { base: coat.base, patches };
}

function blobAround(center: Point, size: number, random: () => number): Point[] {
  const points = Array.from({ length: POINTS_PER_PATCH }, (_, index) => {
    const angle = (index / POINTS_PER_PATCH) * 2 * Math.PI;
    const distance = size * (0.6 + random() * 0.65);
    return {
      x: center.x + Math.cos(angle) * distance * 1.15,
      y: center.y + Math.sin(angle) * distance,
    };
  });
  const [first] = points;
  return first ? [...points, first] : points;
}

function hashOf(text: string): number {
  return [...text].reduce((hash, letter) => (hash * HASH_FACTOR + letter.charCodeAt(0)) | 0, 7);
}
