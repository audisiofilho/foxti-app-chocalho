// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { CivilDate } from '@/domain/civil-date';
import { useHerdBook } from '@/herd-book/herd-book';
import { ageText, fullDate } from '@/texts/dates';
import { Button } from '@/ui/components/button';
import { Calendar } from '@/ui/components/calendar';
import { Text } from '@/ui/components/text';
import { space } from '@/ui/theme/scale';

interface BirthFieldProps {
  value: CivilDate | null;
  onChange: (date: CivilDate | null) => void;
}

export function BirthField({ value, onChange }: BirthFieldProps) {
  const { today } = useHerdBook();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <View style={styles.field}>
      <Text variant="strong">Quando nasceu?</Text>
      <Button
        label={value ? `${fullDate(value)}. ${ageText(value, today)}` : 'Não sei. Escolher o dia'}
        icon="calendar"
        tone="outline"
        onPress={() => {
          setIsOpen(!isOpen);
        }}
      />
      {isOpen && (
        <Calendar
          value={value}
          today={today}
          latest={today}
          onChange={(date) => {
            onChange(date);
            setIsOpen(false);
          }}
        />
      )}
      {value !== null && (
        <Button
          label="Tirar a data"
          tone="quiet"
          onPress={() => {
            onChange(null);
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({ field: { gap: space.s } });
