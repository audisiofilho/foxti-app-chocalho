// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useCallback, useEffect, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, View } from 'react-native';

import { ringBell } from '@/platform/ring-bell';
import { useReducedMotion } from '@/platform/use-reduced-motion';

import { fonts } from '../theme/scale';
import { useTheme } from '../theme/theme';
import { Text } from '../components/text';
import { Ferro } from './ferro';

const SWING_MILLISECONDS = 1500;
const SWING_DEGREES = 11;
/** O número fica no meio do corpo do sino, não no meio do desenho. */
const NUMBER_TOP_RATIO = 0.235;
const NUMBER_SIZE_RATIO = 0.4;
const THIN_LINE = 2.7;

interface SwingingBellProps {
  size: number;
  /** Quantas coisas há para hoje. Nulo deixa o sino vazio. */
  count?: number | null;
  color?: string;
}

/** O chocalho grande. Balança ao abrir, se há o que fazer, e sempre que alguém toca nele. */
export function SwingingBell({ size, count = null, color }: SwingingBellProps) {
  const { colors } = useTheme();
  const isReduced = useReducedMotion();
  const [swing] = useState(() => new Animated.Value(0));
  const startSwinging = useCallback(() => {
    if (isReduced) return;
    swing.setValue(0);
    Animated.timing(swing, {
      toValue: 1,
      duration: SWING_MILLISECONDS,
      easing: Easing.out(Easing.quad),
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [swing, isReduced]);
  const hasSomethingToDo = count !== null && count > 0;
  useEffect(() => {
    if (hasSomethingToDo) startSwinging();
  }, [hasSomethingToDo, startSwinging]);
  const stroke = color ?? colors.onBrand;
  return (
    <Pressable
      role="button"
      aria-label={hasSomethingToDo ? `${count} para fazer. Tocar o chocalho` : 'Tocar o chocalho'}
      onPress={() => {
        ringBell();
        startSwinging();
      }}
    >
      <Animated.View
        style={[
          styles.bell,
          { width: size, height: size, transform: [{ rotate: rotationOf(swing) }] },
        ]}
      >
        <Ferro name="bell" size={size} color={stroke} thickness={THIN_LINE} />
        {hasSomethingToDo && (
          <View style={[styles.number, { top: size * NUMBER_TOP_RATIO }]}>
            <Text
              maxFontSizeMultiplier={1}
              style={{
                fontFamily: fonts.bold,
                fontSize: size * NUMBER_SIZE_RATIO,
                lineHeight: size * NUMBER_SIZE_RATIO * 1.1,
                color: stroke,
              }}
            >
              {count}
            </Text>
          </View>
        )}
      </Animated.View>
    </Pressable>
  );
}

/** Vai e volta, cada vez menos, como badalo que perde a força. */
function rotationOf(swing: Animated.Value) {
  const steps = [0, 1, -0.8, 0.55, -0.35, 0.18, 0];
  return swing.interpolate({
    inputRange: steps.map((_, index) => index / (steps.length - 1)),
    outputRange: steps.map((step) => `${step * SWING_DEGREES}deg`),
  });
}

const styles = StyleSheet.create({
  bell: { transformOrigin: 'top center' },
  number: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
});
