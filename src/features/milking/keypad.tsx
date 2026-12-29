// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { Pressable, View } from 'react-native';

import type { LitersKey } from '@/domain/milk/liters-entry';
import { Text } from '@/ui/components/text';
import { Ferro } from '@/ui/ferro/ferro';
import { fonts, radius, space } from '@/ui/theme/scale';
import { themedStyles, useTheme } from '@/ui/theme/theme';

const ROWS: readonly (readonly LitersKey[])[] = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  [',', '0', 'erase'],
];

const KEY_LABELS: Partial<Record<LitersKey, string>> = { ',': 'Vírgula', erase: 'Apagar' };

interface KeypadProps {
  keyHeight: number;
  onKey: (key: LitersKey) => void;
}

/** Teclas que ocupam metade da tela: dá para acertar com o polegar molhado. */
export function Keypad({ keyHeight, onKey }: KeypadProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.keypad}>
      {ROWS.map((keys) => (
        <View key={keys[0]} style={styles.row}>
          {keys.map((key) => (
            <Pressable
              key={key}
              role="button"
              aria-label={KEY_LABELS[key] ?? key}
              onPress={() => {
                onKey(key);
              }}
              style={({ pressed }) => [
                styles.key,
                { height: keyHeight },
                pressed && styles.pressed,
              ]}
            >
              {key === 'erase' ? (
                <Ferro name="erase" size={32} color={colors.ink} />
              ) : (
                <Text style={styles.digit} maxFontSizeMultiplier={1}>
                  {key}
                </Text>
              )}
            </Pressable>
          ))}
        </View>
      ))}
    </View>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  keypad: { gap: space.s },
  row: { flexDirection: 'row', gap: space.s },
  key: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.medium,
    backgroundColor: colors.surface,
  },
  pressed: { backgroundColor: colors.tag },
  digit: { fontFamily: fonts.semiBold, fontSize: 32, lineHeight: 38 },
}));
