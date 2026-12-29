// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { Pressable, StyleSheet } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

import { Ferro } from '../ferro/ferro';
import type { FerroName } from '../ferro/ferro-shapes';
import { radius, touchSize } from '../theme/scale';

interface IconButtonProps {
  icon: FerroName;
  /** Diz o que o botão faz para quem não vê o desenho. */
  label: string;
  onPress: () => void;
  color?: string;
  style?: StyleProp<ViewStyle>;
}

export function IconButton({ icon, label, onPress, color, style }: IconButtonProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed, style]}
    >
      <Ferro name={icon} size={26} {...(color !== undefined && { color })} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: touchSize.minimum,
    height: touchSize.minimum,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.medium,
  },
  pressed: { opacity: 0.6 },
});
