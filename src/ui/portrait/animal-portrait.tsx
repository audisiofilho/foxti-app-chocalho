// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { Image, StyleSheet, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import type { Animal } from '@/domain/herd/animal';
import { animalLabel } from '@/texts/herd-words';

import { createHide } from './hide-pattern';

const FRAME = 100;
const CORNER_RATIO = 0.3;

/** A foto da vaca ou, sem foto, um pedaço do couro dela. */
export function AnimalPortrait({ animal, size = 52 }: { animal: Animal; size?: number }) {
  const frame = { width: size, height: size, borderRadius: size * CORNER_RATIO };
  if (animal.photo !== null) {
    return (
      <Image source={{ uri: animal.photo }} style={frame} alt={`Foto de ${animalLabel(animal)}`} />
    );
  }
  return (
    <View style={[styles.hide, frame]}>
      <Hide animal={animal} width={FRAME} height={FRAME} />
    </View>
  );
}

export function Hide({
  animal,
  width,
  height,
}: {
  animal: Pick<Animal, 'id' | 'breed'>;
  width: number;
  height: number;
}) {
  const { base, patches } = createHide(animal.id, animal.breed, width, height);
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      <Rect width={width} height={height} fill={base} />
      {patches.map(({ path, color }) => (
        <Path key={path} d={path} fill={color} />
      ))}
    </Svg>
  );
}

const styles = StyleSheet.create({
  hide: { overflow: 'hidden' },
});
