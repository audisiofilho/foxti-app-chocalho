// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { View } from 'react-native';

import { daysBetween } from '@/domain/civil-date';
import type { HerdMember } from '@/domain/herd/herd-overview';
import { DECILITERS_PER_LITER } from '@/domain/milk/liters-entry';
import { animalDays } from '@/domain/numbers/daily-milk';
import { useHerdBook } from '@/herd-book/herd-book';
import { dateWithin } from '@/texts/dates';
import { animalLabel } from '@/texts/herd-words';
import { countOf, formatNumber } from '@/texts/quantities';
import { Text } from '@/ui/components/text';
import { LineChart } from '@/ui/charts/line-chart';
import type { LinePoint } from '@/ui/charts/line-chart';

const FEWEST_DAYS_FOR_CURVE = 3;

/** A curva da lactação em andamento. O dia de hoje fica de fora até fechar. */
export function CowMilk({ member: { cycle, history } }: { member: HerdMember }) {
  const { notebook, today } = useHerdBook();
  const { milkingSince } = cycle;
  if (milkingSince === null) return null;
  const days = animalDays(notebook.milkings, history.animal.id).filter(
    ({ date }) => date >= milkingSince && date < today,
  );
  const last = days.at(-1);
  if (!last || days.length < FEWEST_DAYS_FOR_CURVE) {
    return (
      <Text tone="soft">A curva aparece depois de {FEWEST_DAYS_FOR_CURVE} dias de ordenha.</Text>
    );
  }
  const points = days.map(({ date, deciliters }): LinePoint => ({
    key: date,
    label: dateWithin(date, today),
    value: deciliters / DECILITERS_PER_LITER,
  }));
  const best = points.reduce((highest, point) => (point.value > highest.value ? point : highest));
  const liters = (value: number) => `${formatNumber(value, 1)} litros`;
  return (
    <LineChart
      points={points}
      formatValue={liters}
      summary={`Leite por dia de ${animalLabel(history.animal)} desde o parto. Último dia: ${liters(points.at(-1)?.value ?? 0)}. Melhor dia: ${liters(best.value)}.`}
      edges={['Parto', 'Ontem']}
      renderReadout={(point, isSelected) => (
        <View>
          <Text variant="title">{liters(point.value)}</Text>
          <Text variant="caption" tone="soft">
            {isSelected
              ? point.label
              : `no último dia. Dando leite há ${countOf(daysBetween(milkingSince, today), 'dia', 'dias')}`}
          </Text>
        </View>
      )}
    />
  );
}
