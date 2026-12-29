// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { ReactNode } from 'react';
import Svg, { G, Path } from 'react-native-svg';

import { useTheme } from '../theme/theme';
import { ChartFrame } from './chart-frame';
import type { ChartItem, PlotSize } from './chart-frame';

const WIDEST_COLUMN = 24;
const COLUMN_SHARE = 0.68;
const CORNER = 4;
/** Fresta entre o tanque e o descarte, para um não parecer sombra do outro. */
const SEGMENT_GAP = 2;
const UNSELECTED_OPACITY = 0.35;

export interface MilkColumn extends ChartItem {
  tank: number;
  discard: number;
}

interface ColumnChartProps {
  columns: readonly MilkColumn[];
  height?: number;
  summary: string;
  edges: readonly [string, string];
  formatRow: (column: MilkColumn) => string;
  renderReadout: (column: MilkColumn, isSelected: boolean) => ReactNode;
}

/** Leite por dia: tanque embaixo, descarte em cima. */
export function ColumnChart({ columns, height = 170, ...frame }: ColumnChartProps) {
  return (
    <ChartFrame
      items={columns}
      largest={Math.max(...columns.map(({ tank, discard }) => tank + discard))}
      height={height}
      {...frame}
      renderPlot={(size, selectedIndex) => (
        <Columns columns={columns} size={size} selectedIndex={selectedIndex} />
      )}
    />
  );
}

interface ColumnsProps {
  columns: readonly MilkColumn[];
  size: PlotSize;
  selectedIndex: number | null;
}

function Columns({ columns, size: { width, height, scale }, selectedIndex }: ColumnsProps) {
  const { colors } = useTheme();
  const slot = width / columns.length;
  const columnWidth = Math.min(WIDEST_COLUMN, slot * COLUMN_SHARE);
  return (
    <Svg width={width} height={height}>
      {columns.map(({ discard, key, tank }, index) => {
        const x = index * slot + (slot - columnWidth) / 2;
        const tankTop = height - scale(tank);
        const discardHeight = Math.max(0, scale(discard) - SEGMENT_GAP);
        const isDimmed = selectedIndex !== null && selectedIndex !== index;
        return (
          <G key={key} opacity={isDimmed ? UNSELECTED_OPACITY : 1}>
            <Path
              d={columnPath(x, height, columnWidth, scale(tank), discardHeight > 0 ? 0 : CORNER)}
              fill={colors.milk}
            />
            {discardHeight > 0 && (
              <Path
                d={columnPath(x, tankTop - SEGMENT_GAP, columnWidth, discardHeight, CORNER)}
                fill={colors.discard}
              />
            )}
          </G>
        );
      })}
    </Svg>
  );
}

/** Reta na base e arredondada em cima, que é onde se lê o valor. */
function columnPath(x: number, base: number, width: number, height: number, corner: number) {
  const radius = Math.min(corner, height, width / 2);
  const top = base - height;
  return [
    `M${x} ${base}V${top + radius}`,
    `Q${x} ${top} ${x + radius} ${top}`,
    `H${x + width - radius}`,
    `Q${x + width} ${top} ${x + width} ${top + radius}`,
    `V${base}Z`,
  ].join('');
}
