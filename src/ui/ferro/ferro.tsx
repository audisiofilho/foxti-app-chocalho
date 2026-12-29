// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import Svg, { Path } from 'react-native-svg';

import { FERRO_FRAME, ferroShapes } from './ferro-shapes';
import type { FerroName } from './ferro-shapes';
import { useTheme } from '../theme/theme';

const USUAL_THICKNESS = 4;

interface FerroProps {
  name: FerroName;
  size?: number;
  color?: string;
  /** Grossura do traço no quadro de 48. Desenho grande pede traço mais fino. */
  thickness?: number;
}

/** Decorativo: o nome da ação vem sempre escrito ao lado ou no rótulo do botão. */
export function Ferro({ name, size = 28, color, thickness = USUAL_THICKNESS }: FerroProps) {
  const { colors } = useTheme();
  return (
    <Svg
      width={size}
      height={size}
      viewBox={`0 0 ${FERRO_FRAME} ${FERRO_FRAME}`}
      fill="none"
      stroke={color ?? colors.ferro}
      strokeWidth={thickness}
      strokeLinejoin="round"
      aria-hidden
    >
      {ferroShapes[name].map((path) => (
        <Path key={path} d={path} />
      ))}
    </Svg>
  );
}
