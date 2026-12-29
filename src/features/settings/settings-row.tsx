// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { Pressable, View } from 'react-native';

import { Text } from '@/ui/components/text';
import { Ferro } from '@/ui/ferro/ferro';
import type { FerroName } from '@/ui/ferro/ferro-shapes';
import { space } from '@/ui/theme/scale';
import { themedStyles, useTheme } from '@/ui/theme/theme';

interface SettingsRowProps {
  ferro: FerroName;
  title: string;
  /** Como está agora, para não precisar abrir. */
  detail: string;
  onPress: () => void;
}

export function SettingsRow({ ferro, title, detail, onPress }: SettingsRowProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <Pressable
      role="link"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Ferro name={ferro} size={34} />
      <View style={styles.texts}>
        <Text variant="strong">{title}</Text>
        <Text variant="caption" tone="soft">
          {detail}
        </Text>
      </View>
      <Ferro name="forward" size={20} color={colors.inkSoft} />
    </Pressable>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.l,
    minHeight: 72,
    paddingVertical: space.m,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  texts: { flex: 1 },
  pressed: { opacity: 0.6 },
}));
