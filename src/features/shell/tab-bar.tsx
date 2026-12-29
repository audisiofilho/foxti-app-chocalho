// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useRouter } from 'expo-router';
import type { TabListProps, TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, View } from 'react-native';
import type { ComponentProps } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { routes } from '@/features/routes';
import { Text } from '@/ui/components/text';
import { Ferro } from '@/ui/ferro/ferro';
import type { FerroName } from '@/ui/ferro/ferro-shapes';
import { CONTENT_MAX_WIDTH, TAB_BAR_HEIGHT, fonts, radius } from '@/ui/theme/scale';
import { themedStyles, useTheme } from '@/ui/theme/theme';

const REGISTER_BUTTON_SIZE = 60;

export function TabBar({ children, ...props }: TabListProps) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  return (
    <View
      {...props}
      style={[styles.bar, { height: TAB_BAR_HEIGHT + insets.bottom, paddingBottom: insets.bottom }]}
    >
      <View style={styles.items}>{children}</View>
    </View>
  );
}

type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> &
  Pick<ComponentProps<typeof Pressable>, 'ref'> & { icon: FerroName; label: string };

export function TabButton({ icon, label, isFocused = false, ...props }: TabButtonProps) {
  return (
    <TabItem
      {...props}
      icon={icon}
      label={label}
      isCurrent={isFocused}
      aria-current={isFocused ? 'page' : undefined}
    />
  );
}

/** A ordenha abre por cima de tudo: no curral, a barra de baixo só atrapalha. */
export function MilkingButton() {
  const router = useRouter();
  return (
    <TabItem
      icon="milk"
      label="Ordenha"
      isCurrent={false}
      onPress={() => {
        router.push(routes.milking);
      }}
    />
  );
}

export function RegisterButton() {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.item}>
      <Pressable
        role="button"
        aria-label="Registrar o que aconteceu"
        onPress={() => {
          router.push(routes.register);
        }}
        style={({ pressed }) => [styles.register, pressed && styles.pressed]}
      >
        <Ferro name="plus" size={32} color={colors.onAction} thickness={6} />
      </Pressable>
    </View>
  );
}

type TabItemProps = ComponentProps<typeof Pressable> & {
  icon: FerroName;
  label: string;
  isCurrent: boolean;
};

function TabItem({ icon, label, isCurrent, ...props }: TabItemProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <Pressable role="link" aria-label={label} {...props} style={styles.item}>
      <View style={[styles.mark, isCurrent && styles.currentMark]}>
        <Ferro name={icon} size={28} color={isCurrent ? colors.onTag : colors.inkSoft} />
      </View>
      <Text
        variant="caption"
        tone={isCurrent ? 'ink' : 'soft'}
        style={isCurrent && styles.currentLabel}
        maxFontSizeMultiplier={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.background,
  },
  items: {
    flex: 1,
    flexDirection: 'row',
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    paddingHorizontal: 4,
  },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  mark: { paddingHorizontal: 14, paddingVertical: 3, borderRadius: radius.small },
  currentMark: { backgroundColor: colors.tag },
  currentLabel: { fontFamily: fonts.bold },
  register: {
    width: REGISTER_BUTTON_SIZE,
    height: REGISTER_BUTTON_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.large,
    backgroundColor: colors.action,
  },
  pressed: { opacity: 0.8 },
}));
