// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import Svg, { Path } from 'react-native-svg';

import { BRAND_FRAME, pathOf } from '@/domain/farm-brand/farm-brand';
import type { FarmBrand } from '@/domain/farm-brand/farm-brand';

import { useTheme } from '../theme/theme';
import { Ferro } from './ferro';

/** A mesma grossura dos ferros do aplicativo, na proporção do quadro de 100. */
const THICKNESS = 8.5;

interface FarmBrandMarkProps {
  brand: FarmBrand;
  size?: number;
  color?: string;
}

/** O ferro da fazenda. Enquanto ela não tem o dela, vale o chocalho. */
export function FarmBrandMark({ brand, size = 32, color }: FarmBrandMarkProps) {
  const { colors } = useTheme();
  const stroke = color ?? colors.ferro;
  if (brand.length === 0) return <Ferro name="bell" size={size} color={stroke} />;
  return (
    <Svg
      width={size}
      height={size}
      viewBox={`0 0 ${BRAND_FRAME} ${BRAND_FRAME}`}
      fill="none"
      stroke={stroke}
      strokeWidth={THICKNESS}
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden
    >
      {brand.map((points, index) => (
        <Path key={index} d={pathOf(points)} />
      ))}
    </Svg>
  );
}
