// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useEffect, useRef, useState } from 'react';
import type { ComponentRef, ReactNode } from 'react';
import { Animated, Easing, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { moveFocusTo } from '@/platform/move-focus';
import { useDismissKey } from '@/platform/use-dismiss-key';
import { useReducedMotion } from '@/platform/use-reduced-motion';

import { IconButton } from '../components/icon-button';
import { Text } from '../components/text';
import { CONTENT_MAX_WIDTH, radius, space } from '../theme/scale';
import { themedStyles } from '../theme/theme';
import { Overlay } from './overlay';

const OPENING_MILLISECONDS = 220;
const OPENING_DISTANCE = 60;

interface SheetProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** Folha que sobe de baixo, perto do dedão. */
export function Sheet(props: SheetProps) {
  return (
    <Overlay>
      <SheetPanel {...props} />
    </Overlay>
  );
}

function SheetPanel({ title, onClose, children }: SheetProps) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const opening = useOpening();
  const panel = useRef<ComponentRef<typeof View>>(null);
  useDismissKey(onClose);
  useEffect(() => {
    moveFocusTo(panel.current);
  }, []);
  return (
    <View style={styles.cover}>
      <Pressable
        aria-label="Fechar"
        role="button"
        tabIndex={-1}
        style={styles.backdrop}
        onPress={onClose}
      />
      <Animated.View
        style={[
          styles.panel,
          { paddingBottom: insets.bottom + space.xl },
          {
            opacity: opening,
            transform: [
              {
                translateY: opening.interpolate({
                  inputRange: [0, 1],
                  outputRange: [OPENING_DISTANCE, 0],
                }),
              },
            ],
          },
        ]}
      >
        <View ref={panel} role="dialog" aria-modal aria-label={title} tabIndex={-1}>
          <View style={styles.header}>
            <Text variant="title" headingLevel={2} style={styles.title}>
              {title}
            </Text>
            <IconButton icon="close" label="Fechar" onPress={onClose} />
          </View>
          <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
            {children}
          </ScrollView>
        </View>
      </Animated.View>
    </View>
  );
}

function useOpening(): Animated.Value {
  const isReduced = useReducedMotion();
  const [opening] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(opening, {
      toValue: 1,
      duration: isReduced ? 0 : OPENING_MILLISECONDS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [opening, isReduced]);
  return opening;
}

const useStyles = themedStyles(({ colors, isDark }) => ({
  cover: { ...StyleSheet.absoluteFill, justifyContent: 'flex-end' },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: isDark ? 'rgba(3, 7, 24, 0.72)' : 'rgba(18, 27, 58, 0.55)',
  },
  panel: {
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    maxHeight: '88%',
    alignSelf: 'center',
    paddingTop: space.l,
    borderTopLeftRadius: radius.large,
    borderTopRightRadius: radius.large,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: space.xl,
    paddingRight: space.s,
  },
  title: { flex: 1 },
  scroll: { flexGrow: 0 },
  content: { paddingHorizontal: space.xl, paddingTop: space.m, gap: space.m },
}));
