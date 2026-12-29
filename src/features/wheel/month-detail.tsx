// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { View } from 'react-native';

import { monthOf, partsOf, firstDayOf } from '@/domain/civil-date';
import type { ExpectedCalving, WheelMonth } from '@/domain/wheel/herd-wheel';
import { useHerdBook } from '@/herd-book/herd-book';
import { monthName } from '@/texts/dates';
import { animalLabel } from '@/texts/herd-words';
import { countOf, listOf } from '@/texts/quantities';
import { capitalize } from '@/texts/sentences';
import { Text } from '@/ui/components/text';
import { radius, space } from '@/ui/theme/scale';
import { themedStyles } from '@/ui/theme/theme';

interface MonthDetailProps {
  month: WheelMonth;
  calvings: readonly ExpectedCalving[];
}

/** O mês tocado na roda, por extenso. */
export function MonthDetail({ month, calvings }: MonthDetailProps) {
  const styles = useStyles();
  const { herd } = useHerdBook();
  const names = calvings
    .filter(({ on }) => monthOf(on) === month.month)
    .flatMap(({ animalId }) => herd.members.get(animalId)?.history.animal ?? [])
    .map(animalLabel);
  const { year } = partsOf(firstDayOf(month.month));
  return (
    <View style={styles.detail} aria-live="polite">
      <Text variant="section">
        {capitalize(monthName(month.month))} de {year}
      </Text>
      <Text>
        {countOf(month.milkingCount, 'vaca dando leite', 'vacas dando leite')}.{' '}
        {names.length === 0
          ? 'Nenhum parto previsto.'
          : `${names.length === 1 ? 'Pare' : 'Parem'}: ${listOf(names)}.`}
      </Text>
    </View>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  detail: { padding: space.l, borderRadius: radius.large, backgroundColor: colors.surface },
}));
