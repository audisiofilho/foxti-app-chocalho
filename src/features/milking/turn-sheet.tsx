// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { View } from 'react-native';

import { addDays } from '@/domain/civil-date';
import type { CivilDate } from '@/domain/civil-date';
import { totalOf, turnsPerDay } from '@/domain/milk/milking';
import type { Turn } from '@/domain/milk/milking';
import { turnStatusOf } from '@/domain/milk/turn-status';
import { useHerdBook } from '@/herd-book/herd-book';
import { currentTurn } from '@/platform/clock';
import { relativeDay } from '@/texts/dates';
import { TURN_NAMES } from '@/texts/herd-words';
import { litersText } from '@/texts/quantities';
import { capitalize } from '@/texts/sentences';
import { Button } from '@/ui/components/button';
import { Text } from '@/ui/components/text';
import { Sheet } from '@/ui/overlay/sheet';
import { space } from '@/ui/theme/scale';
import { themedStyles } from '@/ui/theme/theme';

const DAYS_TO_CORRECT = 4;

interface TurnSheetProps {
  onChoose: (date: CivilDate, turn: Turn) => void;
  onClose: () => void;
}

/** Quem esqueceu de anotar ontem anota hoje. */
export function TurnSheet({ onChoose, onClose }: TurnSheetProps) {
  const styles = useStyles();
  const { herd, notebook, today } = useHerdBook();
  const { milkingsPerDay, rules } = notebook.settings;
  const turns = turnsPerDay(milkingsPerDay);
  const days = Array.from({ length: DAYS_TO_CORRECT }, (_, index) => addDays(today, -index));
  const turnsOf = (date: CivilDate) =>
    date === today ? turns.slice(0, turns.indexOf(currentTurn(milkingsPerDay)) + 1) : turns;
  return (
    <Sheet title="Qual ordenha?" onClose={onClose}>
      {days.map((date) => (
        <View key={date} style={styles.day}>
          <Text variant="section">{capitalize(relativeDay(date, today))}</Text>
          {turnsOf(date).map((turn) => {
            const status = turnStatusOf(herd.histories, notebook.milkings, { date, turn }, rules);
            const detail = status.isStarted
              ? litersText(totalOf(status.milking, 'tank'))
              : 'não anotada';
            return (
              <Button
                key={turn}
                label={`${capitalize(TURN_NAMES[turn])}: ${detail}`}
                tone="quiet"
                onPress={() => {
                  onChoose(date, turn);
                }}
              />
            );
          })}
        </View>
      ))}
    </Sheet>
  );
}

const useStyles = themedStyles(() => ({
  day: { gap: space.s, marginBottom: space.m },
}));
