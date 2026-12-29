// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import type { FarmBrand } from '@/domain/farm-brand/farm-brand';
import type { Animal } from '@/domain/herd/animal';

import { FarmBrandMark } from '../ferro/farm-brand-mark';
import { createBrandPatch, createHide } from './hide-pattern';

const BURN_MARK = '#1C120D';
const PATCH_SIZE = 132;
const BRAND_SIZE = 76;
const PATCH_FRAME = 100;

interface BurntBrandProps {
  animal: Pick<Animal, 'id' | 'breed'>;
  brand: FarmBrand;
}

/** O ferro da fazenda queimado no couro, sempre em uma mancha clara, para aparecer. */
export function BurntBrand({ animal, brand }: BurntBrandProps) {
  const { lightest } = createHide(animal.id, animal.breed, PATCH_FRAME, PATCH_FRAME);
  return (
    <View style={styles.patch}>
      <View style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%" viewBox={`0 0 ${PATCH_FRAME} ${PATCH_FRAME}`} aria-hidden>
          <Path d={createBrandPatch(animal.id, PATCH_FRAME)} fill={lightest} />
        </Svg>
      </View>
      <View style={styles.brand}>
        <FarmBrandMark brand={brand} size={BRAND_SIZE} color={BURN_MARK} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  patch: {
    width: PATCH_SIZE,
    height: PATCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // A marca é mais clara no meio do pelo do que no traço: queimada, não impressa.
  brand: { opacity: 0.85, transform: [{ rotate: '-7deg' }] },
});
