// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { Pressable, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

import { Ferro } from '../ferro/ferro';
import type { FerroName } from '../ferro/ferro-shapes';
import { radius, space, touchSize } from '../theme/scale';
import { themedStyles, useTheme } from '../theme/theme';
import type { Theme } from '../theme/theme';
import { Text } from './text';

export type ButtonTone = 'action' | 'outline' | 'quiet' | 'danger' | 'onDanger';

interface ButtonProps {
  /** Vazio só em botão com ícone, que então precisa de accessibilityLabel. */
  label: string;
  onPress: () => void;
  tone?: ButtonTone;
  icon?: FerroName;
  size?: 'regular' | 'corral';
  isDisabled?: boolean;
  accessibilityLabel?: string;
  /** Para botão de contorno em cima de fundo colorido. */
  labelColor?: string;
  style?: StyleProp<ViewStyle>;
}

export function Button({
  label,
  onPress,
  tone = 'action',
  icon,
  size = 'regular',
  isDisabled = false,
  accessibilityLabel,
  labelColor,
  style,
}: ButtonProps) {
  const styles = useStyles();
  const theme = useTheme();
  const color = labelColor ?? usualLabelColor(tone, theme);
  return (
    <Pressable
      role="button"
      aria-label={accessibilityLabel ?? label}
      aria-disabled={isDisabled}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { minHeight: touchSize[size] },
        styles[tone],
        pressed && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {icon && (
        <View style={styles.icon}>
          <Ferro name={icon} size={size === 'corral' ? 26 : 22} color={color} />
        </View>
      )}
      {label !== '' && (
        <Text
          variant={size === 'corral' ? 'item' : 'strong'}
          style={[styles.label, { color }]}
          numberOfLines={2}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

function usualLabelColor(tone: ButtonTone, { colors }: Theme): string {
  switch (tone) {
    case 'action':
      return colors.onAction;
    case 'danger':
      return colors.onDanger;
    case 'onDanger':
      return colors.danger;
    case 'outline':
    case 'quiet':
      return colors.ink;
  }
}

const useStyles = themedStyles(({ colors }) => ({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.s,
    paddingHorizontal: space.l,
    paddingVertical: space.s,
    borderRadius: radius.medium,
  },
  icon: { flexShrink: 0 },
  label: { textAlign: 'center', flexShrink: 1 },
  action: { backgroundColor: colors.action },
  outline: { borderWidth: 2, borderColor: colors.outline },
  quiet: { backgroundColor: colors.surface },
  danger: { backgroundColor: colors.danger },
  onDanger: { backgroundColor: colors.onDanger },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.4 },
}));
