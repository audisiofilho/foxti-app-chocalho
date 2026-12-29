// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { Pressable, StyleSheet } from 'react-native';

import { Text } from '@/ui/components/text';
import { Ferro } from '@/ui/ferro/ferro';
import { radius, space, touchSize } from '@/ui/theme/scale';

interface SetAsideButtonProps {
  isSetAside: boolean;
  /** Em tela baixa sobra só o desenho. O nome continua no rótulo. */
  isIconOnly: boolean;
  color: string;
  onPress: () => void;
}

/** Leite com grumo na caneca de fundo preto não vai para o tanque, mesmo sem remédio anotado. */
export function SetAsideButton({ isSetAside, isIconOnly, color, onPress }: SetAsideButtonProps) {
  const label = isSetAside ? 'Voltar para o tanque' : 'Separar do tanque';
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { borderColor: color },
        isIconOnly && styles.iconOnly,
        pressed && styles.pressed,
      ]}
    >
      <Ferro name={isSetAside ? 'undo' : 'noTank'} size={24} color={color} />
      {!isIconOnly && (
        <Text variant="strong" style={{ color }}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.s,
    minHeight: touchSize.minimum,
    paddingHorizontal: space.l,
    borderRadius: radius.medium,
    borderWidth: 1.5,
  },
  iconOnly: { width: touchSize.minimum, paddingHorizontal: 0 },
  pressed: { opacity: 0.6 },
});
