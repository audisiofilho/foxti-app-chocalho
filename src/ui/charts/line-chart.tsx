// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { ReactNode } from 'react';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { useTheme } from '../theme/theme';
import { ChartFrame } from './chart-frame';
import type { ChartItem, PlotSize } from './chart-frame';

const LINE_WIDTH = 2;
const DOT_RADIUS = 5;
/** Anel da cor do fundo, para o ponto não sumir em cima da linha. */
const DOT_RING = 2;
const WASH_OPACITY = 0.12;

export interface LinePoint extends ChartItem {
  value: number;
}

interface LineChartProps {
  points: readonly LinePoint[];
  height?: number;
  summary: string;
  edges: readonly [string, string];
  formatValue: (value: number) => string;
  renderReadout: (point: LinePoint, isSelected: boolean) => ReactNode;
}

export function LineChart({
  points,
  height = 150,
  summary,
  edges,
  formatValue,
  renderReadout,
}: LineChartProps) {
  return (
    <ChartFrame
      items={points}
      largest={Math.max(...points.map(({ value }) => value))}
      height={height}
      summary={summary}
      edges={edges}
      renderReadout={renderReadout}
      formatRow={({ value }) => formatValue(value)}
      renderPlot={(size, selectedIndex) => (
        <LinePlot points={points} size={size} selectedIndex={selectedIndex} />
      )}
    />
  );
}

interface LinePlotProps {
  points: readonly LinePoint[];
  size: PlotSize;
  selectedIndex: number | null;
}

function LinePlot({ points, size: { width, height, scale }, selectedIndex }: LinePlotProps) {
  const { colors } = useTheme();
  const slot = width / points.length;
  const places = points.map(({ value }, index) => ({
    x: (index + 0.5) * slot,
    y: height - scale(value),
  }));
  const line = places.map(({ x, y }, index) => `${index === 0 ? 'M' : 'L'}${x} ${y}`).join('');
  const first = places[0];
  const last = places.at(-1);
  const marked = selectedIndex === null ? last : places[selectedIndex];
  if (!first || !last || !marked) return null;
  return (
    <Svg width={width} height={height} style={{ overflow: 'visible' }}>
      <Path
        d={`${line}L${last.x} ${height}L${first.x} ${height}Z`}
        fill={colors.milk}
        opacity={WASH_OPACITY}
      />
      {selectedIndex !== null && (
        <Line x1={marked.x} x2={marked.x} y1={0} y2={height} stroke={colors.outline} />
      )}
      <Path
        d={line}
        fill="none"
        stroke={colors.milk}
        strokeWidth={LINE_WIDTH}
        strokeLinejoin="round"
      />
      <Circle
        cx={marked.x}
        cy={marked.y}
        r={DOT_RADIUS}
        fill={colors.milk}
        stroke={colors.background}
        strokeWidth={DOT_RING}
      />
    </Svg>
  );
}
