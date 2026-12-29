// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';
import { View } from 'react-native';
import type { GestureResponderEvent } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { BRAND_FRAME, forgeStroke, pathOf } from '@/domain/farm-brand/farm-brand';
import type { FarmBrand, Point, Stroke } from '@/domain/farm-brand/farm-brand';
import { radius } from '@/ui/theme/scale';
import { themedStyles, useTheme } from '@/ui/theme/theme';

const LINE_THICKNESS = 8.5;

interface BrandCanvasProps {
  brand: FarmBrand;
  onStroke: (stroke: Stroke) => void;
}

/** O dedo desenha e, ao soltar, o traço tremido vira traço de ferro. */
export function BrandCanvas({ brand, onStroke }: BrandCanvasProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  const [size, setSize] = useState(0);
  const [drawing, setDrawing] = useState<readonly Point[]>([]);
  const pointFrom = ({ nativeEvent: { locationX, locationY } }: GestureResponderEvent): Point => ({
    x: clamp((locationX / size) * BRAND_FRAME),
    y: clamp((locationY / size) * BRAND_FRAME),
  });
  const finish = () => {
    if (drawing.length > 0) onStroke(forgeStroke(drawing));
    setDrawing([]);
  };
  return (
    <View
      role="img"
      aria-label={`Quadro para desenhar o ferro. ${brand.length} traços até agora`}
      style={styles.canvas}
      onLayout={({ nativeEvent }) => {
        setSize(nativeEvent.layout.width);
      }}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={(event) => {
        setDrawing([pointFrom(event)]);
      }}
      onResponderMove={(event) => {
        setDrawing((points) => [...points, pointFrom(event)]);
      }}
      onResponderRelease={finish}
      onResponderTerminate={finish}
    >
      <View style={styles.drawing}>
        <Svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${BRAND_FRAME} ${BRAND_FRAME}`}
          fill="none"
          stroke={colors.onBrand}
          strokeWidth={LINE_THICKNESS}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {brand.map((stroke, index) => (
            <Path key={index} d={pathOf(stroke)} />
          ))}
          {drawing.length > 0 && <Path d={rawPath(drawing)} opacity={0.6} />}
        </Svg>
      </View>
    </View>
  );
}

function rawPath([first, ...rest]: readonly Point[]): string {
  if (!first) return '';
  const lines = rest.map(({ x, y }) => `L${x} ${y}`).join('');
  return `M${first.x} ${first.y}${lines || 'h0.01'}`;
}

function clamp(value: number): number {
  return Math.min(BRAND_FRAME, Math.max(0, value));
}

const useStyles = themedStyles(({ colors }) => ({
  canvas: {
    width: '100%',
    maxWidth: 420,
    aspectRatio: 1,
    alignSelf: 'center',
    borderRadius: radius.large,
    backgroundColor: colors.brand,
    cursor: 'auto',
    // Sem isto, o navegador rola a página em vez de desenhar.
    touchAction: 'none',
  },
  drawing: { flex: 1, pointerEvents: 'none' },
}));
