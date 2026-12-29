// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import Svg, { Circle, G, Line, Path, Text as SvgText } from 'react-native-svg';

import type { CivilMonth } from '@/domain/civil-date';
import type { HerdWheel, WheelMonth } from '@/domain/wheel/herd-wheel';
import { shortMonthName } from '@/texts/dates';
import { fonts } from '@/ui/theme/scale';
import { useTheme } from '@/ui/theme/theme';

import { placeCalvings, pointOnWheel, sectorPath, sliceOf } from './wheel-geometry';

const FRAME = 360;
const HALF = FRAME / 2;
const MONTH_NAME_RADIUS = 165;
const RIM_RADIUS = 151;
const CALVING_RADIUS = 134;
const CALVING_SIZE = 27;
/** Cada vaca em leite empurra a fatia do mês para fora. */
const MILK_RADIUS = { inner: 34, outer: 92 };
const SLICE_GAP = 0.004;

interface WheelDrawingProps {
  wheel: HerdWheel;
  tagOf: (animalId: string) => string;
  selected: CivilMonth;
  onSelect: (month: CivilMonth) => void;
  summary: string;
}

export function WheelDrawing({ wheel, tagOf, selected, onSelect, summary }: WheelDrawingProps) {
  const { colors } = useTheme();
  const mostMilking = Math.max(1, ...wheel.months.map(({ milkingCount }) => milkingCount));
  const needle = pointOnWheel(wheel.todayFraction, RIM_RADIUS);
  const needleStart = pointOnWheel(wheel.todayFraction, MILK_RADIUS.inner - 4);
  return (
    <Svg
      width="100%"
      viewBox={`${-HALF} ${-HALF} ${FRAME} ${FRAME}`}
      style={{ aspectRatio: 1 }}
      role="img"
      aria-label={summary}
    >
      {wheel.months.map((month) => (
        <MonthSlice
          key={month.month}
          month={month}
          largest={mostMilking}
          isSelected={month.month === selected}
          onSelect={onSelect}
        />
      ))}
      <Circle r={RIM_RADIUS} fill="none" stroke={colors.ferro} strokeWidth={4} />
      <Line
        x1={needleStart.x}
        y1={needleStart.y}
        x2={needle.x}
        y2={needle.y}
        stroke={colors.ferro}
        strokeWidth={3}
      />
      <Circle cx={needle.x} cy={needle.y} r={7} fill={colors.ferro} />
      {placeCalvings(wheel.calvings, {
        outerRadius: CALVING_RADIUS,
        markSize: CALVING_SIZE,
      }).map(({ calving, x, y }) => (
        <G key={calving.animalId}>
          <Circle
            cx={x}
            cy={y}
            r={CALVING_SIZE / 2 - 1}
            fill={calving.isConfirmed ? colors.tag : colors.background}
            stroke={calving.isConfirmed ? colors.background : colors.ferro}
            strokeWidth={calving.isConfirmed ? 1.5 : 2}
          />
          <SvgText
            x={x}
            y={y + 4.2}
            textAnchor="middle"
            fontFamily={fonts.bold}
            fontSize={11.5}
            fill={calving.isConfirmed ? colors.onTag : colors.ink}
          >
            {tagOf(calving.animalId)}
          </SvgText>
        </G>
      ))}
      <SvgText
        y={7}
        textAnchor="middle"
        fontFamily={fonts.bold}
        fontSize={27}
        fill={colors.ink}
        stroke="none"
      >
        {wheel.milkingToday}
      </SvgText>
    </Svg>
  );
}

interface MonthSliceProps {
  month: WheelMonth;
  largest: number;
  isSelected: boolean;
  onSelect: (month: CivilMonth) => void;
}

function MonthSlice({ month, largest, isSelected, onSelect }: MonthSliceProps) {
  const { colors } = useTheme();
  const slice = sliceOf(month.month);
  const trimmed = { start: slice.start + SLICE_GAP, end: slice.end - SLICE_GAP };
  const middle = (slice.start + slice.end) / 2;
  const name = pointOnWheel(middle, MONTH_NAME_RADIUS);
  const share = month.milkingCount / largest;
  const milkRadius = MILK_RADIUS.inner + (MILK_RADIUS.outer - MILK_RADIUS.inner) * share;
  const count = pointOnWheel(middle, Math.max(milkRadius - 13, MILK_RADIUS.inner + 13));
  const hasRoomInside = milkRadius - MILK_RADIUS.inner > 22;
  return (
    <G
      onPress={() => {
        onSelect(month.month);
      }}
    >
      <Path
        d={sectorPath(slice, MILK_RADIUS.inner, RIM_RADIUS)}
        fill={isSelected ? colors.surfacePressed : colors.surface}
        stroke={colors.background}
        strokeWidth={2}
      />
      {month.milkingCount > 0 && (
        <Path d={sectorPath(trimmed, MILK_RADIUS.inner, milkRadius)} fill={colors.milk} />
      )}
      <SvgText
        x={count.x}
        y={count.y + 4.5}
        textAnchor="middle"
        fontFamily={fonts.bold}
        fontSize={13}
        fill={hasRoomInside ? colors.background : colors.ink}
      >
        {month.milkingCount}
      </SvgText>
      <SvgText
        x={name.x}
        y={name.y + 4.5}
        textAnchor="middle"
        fontFamily={isSelected ? fonts.bold : fonts.regular}
        fontSize={14}
        fill={isSelected ? colors.ink : colors.inkSoft}
      >
        {shortMonthName(month.month)}
      </SvgText>
    </G>
  );
}
