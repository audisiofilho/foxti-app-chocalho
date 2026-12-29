// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { addMonths, calendarWeeksOf, firstDayOf, monthOf, partsOf } from '@/domain/civil-date';
import type { CivilDate } from '@/domain/civil-date';
import { fullDate, monthName } from '@/texts/dates';

import { radius, space, touchSize } from '../theme/scale';
import { themedStyles } from '../theme/theme';
import { IconButton } from './icon-button';
import { Text } from './text';

const WEEKDAY_LETTERS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const MONTHS_PER_YEAR = 12;

interface CalendarProps {
  value: CivilDate | null;
  onChange: (date: CivilDate) => void;
  today: CivilDate;
  /** Último dia que se pode escolher. Sem ele, qualquer dia vale. */
  latest?: CivilDate;
}

/** Mês inteiro à vista. O ano anda sozinho, para achar o nascimento de vaca velha. */
export function Calendar({ value, onChange, today, latest }: CalendarProps) {
  const styles = useStyles();
  const [visibleMonth, setVisibleMonth] = useState(() => monthOf(value ?? today));
  const move = (months: number) => {
    setVisibleMonth(monthOf(addMonths(firstDayOf(visibleMonth), months)));
  };
  const { year } = partsOf(firstDayOf(visibleMonth));
  return (
    <View style={styles.calendar}>
      <Mover
        label={monthName(visibleMonth)}
        unit="Mês"
        onMove={(direction) => {
          move(direction);
        }}
      />
      <Mover
        label={String(year)}
        unit="Ano"
        onMove={(direction) => {
          move(direction * MONTHS_PER_YEAR);
        }}
      />
      <View style={styles.week} aria-hidden>
        {WEEKDAY_LETTERS.map((letter, index) => (
          <Text key={index} variant="caption" tone="soft" style={styles.weekday}>
            {letter}
          </Text>
        ))}
      </View>
      {calendarWeeksOf(visibleMonth).map((week) => (
        <View key={week[0]} style={styles.week}>
          {week.map((date) => (
            <Day
              key={date}
              date={date}
              isOutside={monthOf(date) !== visibleMonth}
              isChosen={date === value}
              isToday={date === today}
              isDisabled={latest !== undefined && date > latest}
              onChoose={onChange}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

function Mover({
  label,
  unit,
  onMove,
}: {
  label: string;
  unit: 'Mês' | 'Ano';
  onMove: (direction: 1 | -1) => void;
}) {
  const styles = useStyles();
  return (
    <View style={styles.mover}>
      <IconButton
        icon="back"
        label={`${unit} anterior`}
        onPress={() => {
          onMove(-1);
        }}
      />
      <Text variant="strong" aria-live="polite">
        {label}
      </Text>
      <IconButton
        icon="forward"
        label={`${unit} seguinte`}
        onPress={() => {
          onMove(1);
        }}
      />
    </View>
  );
}

interface DayProps {
  date: CivilDate;
  isOutside: boolean;
  isChosen: boolean;
  isToday: boolean;
  isDisabled: boolean;
  onChoose: (date: CivilDate) => void;
}

function Day({ date, isOutside, isChosen, isToday, isDisabled, onChoose }: DayProps) {
  const styles = useStyles();
  if (isOutside) return <View style={styles.day} />;
  return (
    <Pressable
      role="button"
      aria-label={fullDate(date)}
      aria-pressed={isChosen}
      disabled={isDisabled}
      onPress={() => {
        onChoose(date);
      }}
      style={[styles.day, isToday && styles.today, isChosen && styles.chosen]}
    >
      <Text
        variant="strong"
        tone={isChosen ? 'onAction' : 'ink'}
        style={isDisabled && styles.disabled}
      >
        {partsOf(date).day}
      </Text>
    </Pressable>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  calendar: {
    padding: space.s,
    borderRadius: radius.large,
    backgroundColor: colors.surface,
  },
  mover: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  week: { flexDirection: 'row' },
  weekday: { flex: 1, textAlign: 'center', paddingVertical: space.xs },
  day: {
    flex: 1,
    height: touchSize.minimum,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.small,
  },
  today: { borderWidth: 2, borderColor: colors.outline },
  chosen: { backgroundColor: colors.action },
  disabled: { opacity: 0.35 },
}));
