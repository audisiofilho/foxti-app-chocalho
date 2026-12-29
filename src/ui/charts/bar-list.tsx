// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '../components/text';
import { space } from '../theme/scale';
import { themedStyles, useTheme } from '../theme/theme';

export interface BarItem {
  key: string;
  name: string;
  value: number;
  valueText: string;
  note?: string;
  isWarning?: boolean;
  leading?: ReactNode;
  onPress: () => void;
}

/** Barras deitadas, da maior para a menor, com o nome e o valor escritos. */
export function BarList({ items }: { items: readonly BarItem[] }) {
  const { colors } = useTheme();
  const styles = useStyles();
  const largest = Math.max(...items.map(({ value }) => value), 1);
  return (
    <View>
      {items.map(({ key, isWarning = false, leading, name, note, onPress, value, valueText }) => (
        <Pressable
          key={key}
          role="link"
          onPress={onPress}
          style={({ pressed }) => [styles.row, pressed && styles.pressed]}
        >
          {leading}
          <View style={styles.body}>
            <View style={styles.texts}>
              <Text variant="strong">{name}</Text>
              <Text variant="strong">{valueText}</Text>
            </View>
            <View style={styles.track}>
              <View
                style={[
                  styles.bar,
                  {
                    width: `${(value / largest) * 100}%`,
                    backgroundColor: isWarning ? colors.discard : colors.milk,
                  },
                ]}
              />
            </View>
            {note && (
              <Text variant="caption" tone={isWarning ? 'danger' : 'soft'}>
                {note}
              </Text>
            )}
          </View>
        </Pressable>
      ))}
    </View>
  );
}

const useStyles = themedStyles(() => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.m, paddingVertical: space.s },
  body: { flex: 1, gap: 6 },
  texts: { flexDirection: 'row', justifyContent: 'space-between' },
  track: { height: 10 },
  bar: { height: 10, borderTopRightRadius: 4, borderBottomRightRadius: 4 },
  pressed: { opacity: 0.6 },
}));
