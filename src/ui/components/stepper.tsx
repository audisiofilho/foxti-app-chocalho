// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { View } from 'react-native';

import { radius, space } from '../theme/scale';
import { themedStyles } from '../theme/theme';
import { IconButton } from './icon-button';
import { Text } from './text';

interface StepperProps {
  label: string;
  hint?: string;
  value: number;
  onChange: (value: number) => void;
  minimum: number;
  maximum: number;
  step?: number;
  format: (value: number) => string;
}

/** Número que muda aos poucos, sem abrir teclado. */
export function Stepper({
  label,
  hint,
  value,
  onChange,
  minimum,
  maximum,
  step = 1,
  format,
}: StepperProps) {
  const styles = useStyles();
  const move = (amount: number) => {
    onChange(Math.min(maximum, Math.max(minimum, value + amount)));
  };
  return (
    <View style={styles.row}>
      <View style={styles.texts}>
        <Text variant="strong">{label}</Text>
        {hint && (
          <Text variant="caption" tone="soft">
            {hint}
          </Text>
        )}
      </View>
      <View style={styles.control}>
        <IconButton
          icon="minus"
          label={`Diminuir ${label.toLowerCase()}`}
          onPress={() => {
            move(-step);
          }}
        />
        <Text variant="strong" style={styles.value} aria-live="polite">
          {format(value)}
        </Text>
        <IconButton
          icon="plus"
          label={`Aumentar ${label.toLowerCase()}`}
          onPress={() => {
            move(step);
          }}
        />
      </View>
    </View>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: space.m,
    rowGap: space.s,
  },
  texts: { flexGrow: 1, flexShrink: 1, flexBasis: 150 },
  control: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.medium,
    backgroundColor: colors.surface,
  },
  value: { minWidth: 72, textAlign: 'center' },
}));
