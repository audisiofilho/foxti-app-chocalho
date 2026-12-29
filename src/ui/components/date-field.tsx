// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { addDays } from '@/domain/civil-date';
import type { CivilDate } from '@/domain/civil-date';
import { dateWithin } from '@/texts/dates';

import { space } from '../theme/scale';
import { Calendar } from './calendar';
import { Chip } from './chip';
import { Text } from './text';

interface DateFieldProps {
  label: string;
  value: CivilDate;
  onChange: (date: CivilDate) => void;
  today: CivilDate;
}

/** Quase tudo se anota no mesmo dia. O calendário só abre para quem esqueceu. */
export function DateField({ label, value, onChange, today }: DateFieldProps) {
  const yesterday = addDays(today, -1);
  const isOther = value !== today && value !== yesterday;
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const choose = (date: CivilDate) => {
    onChange(date);
    setIsCalendarOpen(false);
  };
  return (
    <View style={styles.field}>
      <Text variant="strong">{label}</Text>
      <View style={styles.chips}>
        <Chip
          label="Hoje"
          isChosen={value === today}
          onPress={() => {
            choose(today);
          }}
        />
        <Chip
          label="Ontem"
          isChosen={value === yesterday}
          onPress={() => {
            choose(yesterday);
          }}
        />
        <Chip
          label={isOther ? dateWithin(value, today) : 'Outro dia'}
          isChosen={isOther}
          onPress={() => {
            setIsCalendarOpen(!isCalendarOpen);
          }}
        />
      </View>
      {isCalendarOpen && <Calendar value={value} onChange={choose} today={today} latest={today} />}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: space.s },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
});
