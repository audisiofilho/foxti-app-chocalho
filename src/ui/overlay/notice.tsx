// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '../components/text';
import { TAB_BAR_HEIGHT, radius, space, touchSize } from '../theme/scale';
import { themedStyles } from '../theme/theme';
import { Overlay } from './overlay';

const VISIBLE_MILLISECONDS = 7000;

export interface Notice {
  text: string;
  onUndo?: () => void;
}

type ShowNotice = (notice: Notice) => void;

const NoticeContext = createContext<ShowNotice>(() => undefined);

/** Confirma o que acabou de ser anotado e dá uns segundos para desfazer. */
export function useNotice(): ShowNotice {
  return useContext(NoticeContext);
}

export function NoticeProvider({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<Notice | null>(null);
  const showNotice = useMemo<ShowNotice>(
    () => (next) => {
      setNotice({ ...next });
    },
    [],
  );
  useEffect(() => {
    if (notice === null) return undefined;
    const timer = setTimeout(() => {
      setNotice(null);
    }, VISIBLE_MILLISECONDS);
    return () => {
      clearTimeout(timer);
    };
  }, [notice]);
  return (
    <NoticeContext value={showNotice}>
      {children}
      {notice && (
        <Overlay>
          <NoticeBar
            notice={notice}
            onClose={() => {
              setNotice(null);
            }}
          />
        </Overlay>
      )}
    </NoticeContext>
  );
}

function NoticeBar({ notice, onClose }: { notice: Notice; onClose: () => void }) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { onUndo, text } = notice;
  return (
    <View
      role="status"
      aria-live="polite"
      style={[styles.bar, { bottom: insets.bottom + TAB_BAR_HEIGHT + space.m }]}
    >
      <Text variant="strong" style={styles.text}>
        {text}
      </Text>
      {onUndo && (
        <Pressable
          role="button"
          onPress={() => {
            onUndo();
            onClose();
          }}
          style={({ pressed }) => [styles.undo, pressed && styles.pressed]}
        >
          <Text variant="strong" style={styles.undoLabel}>
            Desfazer
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const useStyles = themedStyles(({ colors, isDark }) => ({
  bar: {
    position: 'absolute',
    left: space.m,
    right: space.m,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: touchSize.regular,
    paddingLeft: space.l,
    paddingRight: space.xs,
    borderRadius: radius.medium,
    backgroundColor: isDark ? colors.ink : colors.action,
  },
  text: { flex: 1, paddingVertical: space.m, color: colors.onAction },
  undo: { minHeight: touchSize.minimum, justifyContent: 'center', paddingHorizontal: space.m },
  undoLabel: { color: isDark ? colors.onAction : colors.tag, textDecorationLine: 'underline' },
  pressed: { opacity: 0.7 },
}));
