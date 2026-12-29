// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { Pressable } from 'react-native';

import { space, touchSize } from '../theme/scale';
import { themedStyles } from '../theme/theme';
import { Text } from './text';

interface ChipProps {
  label: string;
  isChosen: boolean;
  onPress: () => void;
}

export function Chip({ label, isChosen, onPress }: ChipProps) {
  const styles = useStyles();
  return (
    <Pressable
      role="button"
      aria-pressed={isChosen}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, isChosen && styles.chosen, pressed && styles.pressed]}
    >
      <Text variant="strong" tone={isChosen ? 'onAction' : 'ink'}>
        {label}
      </Text>
    </Pressable>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  chip: {
    justifyContent: 'center',
    minHeight: touchSize.minimum,
    paddingHorizontal: space.l,
    borderRadius: touchSize.minimum / 2,
    backgroundColor: colors.surface,
  },
  chosen: { backgroundColor: colors.action },
  pressed: { opacity: 0.7 },
}));
