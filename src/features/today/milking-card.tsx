// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';

import { totalOf, turnsPerDay } from '@/domain/milk/milking';
import { turnStatusOf } from '@/domain/milk/turn-status';
import type { TurnStatus } from '@/domain/milk/turn-status';
import { routes } from '@/features/routes';
import { useHerdBook } from '@/herd-book/herd-book';
import { currentTurn } from '@/platform/clock';
import { TURN_NAMES } from '@/texts/herd-words';
import { countOf, litersText } from '@/texts/quantities';
import { Text } from '@/ui/components/text';
import { Ferro } from '@/ui/ferro/ferro';
import { radius, space } from '@/ui/theme/scale';
import { themedStyles, useTheme } from '@/ui/theme/theme';

/** As ordenhas de hoje até agora. A da vez leva direto para o curral. */
export function MilkingCard() {
  const styles = useStyles();
  const { herd, notebook, today } = useHerdBook();
  const { milkingsPerDay, rules } = notebook.settings;
  const turns = turnsPerDay(milkingsPerDay);
  const turnsSoFar = turns.slice(0, turns.indexOf(currentTurn(milkingsPerDay)) + 1);
  const statuses = turnsSoFar
    .map((turn) => turnStatusOf(herd.histories, notebook.milkings, { date: today, turn }, rules))
    .filter(({ queue }) => queue.length > 0);
  if (statuses.length === 0) return null;
  return (
    <View style={styles.card}>
      {statuses.map((status) => (
        <TurnRow key={status.milking.turn} status={status} />
      ))}
    </View>
  );
}

function TurnRow({ status }: { status: TurnStatus }) {
  const { colors } = useTheme();
  const styles = useStyles();
  const router = useRouter();
  const { date, turn } = status.milking;
  return (
    <Pressable
      role="link"
      onPress={() => {
        router.push(routes.milkingOn(date, turn));
      }}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Ferro name="milk" size={38} />
      <View style={styles.texts}>
        <Text variant="section">Ordenha da {TURN_NAMES[turn]}</Text>
        <Text tone="soft">{describe(status)}</Text>
      </View>
      <Ferro name={status.isFinished ? 'check' : 'forward'} size={24} color={colors.ink} />
    </Pressable>
  );
}

function describe({ isFinished, isStarted, milking, progress }: TurnStatus): string {
  const tank = litersText(totalOf(milking, 'tank'));
  if (isFinished) return `${tank} no tanque`;
  if (!isStarted) return `${countOf(progress.total, 'vaca', 'vacas')} para tirar o leite`;
  return `${progress.milked} de ${progress.total} vacas, ${tank}`;
}

const useStyles = themedStyles(({ colors }) => ({
  card: {
    marginTop: space.xl,
    borderRadius: radius.large,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.m,
    padding: space.l,
  },
  texts: { flex: 1 },
  pressed: { backgroundColor: colors.surfacePressed },
}));
