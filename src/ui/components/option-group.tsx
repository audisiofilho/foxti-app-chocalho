// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { Pressable, View } from 'react-native';

import { Ferro } from '../ferro/ferro';
import type { FerroName } from '../ferro/ferro-shapes';
import { radius, space, touchSize } from '../theme/scale';
import { themedStyles, useTheme } from '../theme/theme';
import { Text } from './text';

export interface Option<Value> {
  value: Value;
  label: string;
  icon?: FerroName;
}

interface OptionGroupProps<Value> {
  label: string;
  options: readonly Option<Value>[];
  value: Value | null;
  onChange: (value: Value) => void;
  /** Esconde o rótulo de quem vê, mas não de quem ouve a tela. */
  isLabelHidden?: boolean;
}

/** Escolha com poucas opções, todas à vista. */
export function OptionGroup<Value extends string | number | boolean>({
  label,
  options,
  value,
  onChange,
  isLabelHidden = false,
}: OptionGroupProps<Value>) {
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <View role="radiogroup" aria-label={label} style={styles.group}>
      {!isLabelHidden && <Text variant="strong">{label}</Text>}
      <View style={styles.options}>
        {options.map((option) => {
          const isChosen = option.value === value;
          return (
            <Pressable
              key={String(option.value)}
              role="radio"
              aria-checked={isChosen}
              aria-label={option.label}
              onPress={() => {
                onChange(option.value);
              }}
              style={({ pressed }) => [
                styles.option,
                isChosen && styles.chosen,
                pressed && styles.pressed,
              ]}
            >
              {option.icon && (
                <Ferro
                  name={option.icon}
                  size={24}
                  color={isChosen ? colors.onAction : colors.ferro}
                />
              )}
              <Text variant="strong" tone={isChosen ? 'onAction' : 'ink'}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  group: { gap: space.s },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.s,
    flexGrow: 1,
    minHeight: touchSize.regular,
    paddingHorizontal: space.l,
    borderRadius: radius.medium,
    borderWidth: 2,
    borderColor: colors.outline,
  },
  chosen: { backgroundColor: colors.action, borderColor: colors.action },
  pressed: { opacity: 0.75 },
}));
