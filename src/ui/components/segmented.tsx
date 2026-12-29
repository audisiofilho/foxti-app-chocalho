// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { Pressable, View } from 'react-native';

import { Ferro } from '../ferro/ferro';
import { radius, space, touchSize } from '../theme/scale';
import { themedStyles, useTheme } from '../theme/theme';
import type { Option } from './option-group';
import { Text } from './text';

interface SegmentedProps<Value> {
  label: string;
  options: readonly Option<Value>[];
  value: Value;
  onChange: (value: Value) => void;
}

/** Troca de vista dentro do alto amarelo. */
export function Segmented<Value extends string>({
  label,
  options,
  value,
  onChange,
}: SegmentedProps<Value>) {
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <View role="tablist" aria-label={label} style={styles.group}>
      {options.map((option) => {
        const isChosen = option.value === value;
        const color = isChosen ? colors.brand : colors.onBrand;
        return (
          <Pressable
            key={option.value}
            role="tab"
            aria-selected={isChosen}
            onPress={() => {
              onChange(option.value);
            }}
            style={({ pressed }) => [
              styles.option,
              isChosen && styles.chosen,
              pressed && styles.pressed,
            ]}
          >
            {option.icon && <Ferro name={option.icon} size={22} color={color} />}
            <Text variant="strong" style={{ color }}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  group: {
    flexDirection: 'row',
    borderRadius: radius.medium,
    borderWidth: 2,
    borderColor: colors.onBrand,
    overflow: 'hidden',
  },
  option: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.s,
    minHeight: touchSize.minimum,
  },
  chosen: { backgroundColor: colors.onBrand },
  pressed: { opacity: 0.8 },
}));
