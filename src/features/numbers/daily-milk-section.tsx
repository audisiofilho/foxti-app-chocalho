// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { View } from 'react-native';

import { addDays, daysFrom } from '@/domain/civil-date';
import { DECILITERS_PER_LITER } from '@/domain/milk/liters-entry';
import { dailyMilk } from '@/domain/numbers/daily-milk';
import { useHerdBook } from '@/herd-book/herd-book';
import { dateWithin } from '@/texts/dates';
import { formatNumber, litersText } from '@/texts/quantities';
import { ColumnChart } from '@/ui/charts/column-chart';
import type { MilkColumn } from '@/ui/charts/column-chart';
import { Text } from '@/ui/components/text';
import { space } from '@/ui/theme/scale';
import { themedStyles } from '@/ui/theme/theme';

import { Section } from './section';

const DAYS_SHOWN = 30;

export function DailyMilkSection() {
  const { notebook, today } = useHerdBook();
  const days = dailyMilk(notebook.milkings, daysFrom(addDays(today, -DAYS_SHOWN), DAYS_SHOWN));
  const columns = days.map(({ date, discard, tank }): MilkColumn => ({
    key: date,
    label: dateWithin(date, today),
    tank: tank / DECILITERS_PER_LITER,
    discard: discard / DECILITERS_PER_LITER,
  }));
  const yesterday = days.at(-1);
  const describe = ({ discard, tank }: MilkColumn) =>
    `${formatNumber(tank, 1)} litros${discard > 0 ? ` e ${formatNumber(discard, 1)} de descarte` : ''}`;
  return (
    <Section title="Leite por dia" detail={`Últimos ${DAYS_SHOWN} dias`}>
      <Legend />
      <ColumnChart
        columns={columns}
        edges={[columns[0]?.label ?? '', 'Ontem']}
        formatRow={describe}
        summary={`Leite por dia nos últimos ${DAYS_SHOWN} dias. Ontem foram ${yesterday ? litersText(yesterday.tank) : 'zero litros'} no tanque.`}
        renderReadout={(column, isSelected) => (
          <View>
            <Text variant="title">{formatNumber(column.tank, 1)} litros no tanque</Text>
            <Text variant="caption" tone="soft">
              {isSelected ? column.label : 'Ontem'}
              {column.discard > 0 && `, mais ${formatNumber(column.discard, 1)} de descarte`}
            </Text>
          </View>
        )}
      />
    </Section>
  );
}

function Legend() {
  const styles = useStyles();
  return (
    <View style={styles.legend}>
      <View style={[styles.swatch, styles.tank]} />
      <Text variant="caption">Tanque</Text>
      <View style={[styles.swatch, styles.discard]} />
      <Text variant="caption">Descarte</Text>
    </View>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  legend: { flexDirection: 'row', alignItems: 'center', gap: space.s },
  swatch: { width: 14, height: 14, borderRadius: 3 },
  tank: { backgroundColor: colors.milk },
  discard: { marginLeft: space.m, backgroundColor: colors.discard },
}));
