// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CONTENT_MAX_WIDTH, space } from '../theme/scale';
import { themedStyles } from '../theme/theme';
import { Text } from './text';

interface TabHeaderProps {
  title: string;
  detail?: string;
  action?: ReactNode;
  children?: ReactNode;
}

/** Alto amarelo das abas. */
export function TabHeader({ title, detail, action, children }: TabHeaderProps) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + space.l }]}>
      <View style={styles.content}>
        <View style={styles.titleRow}>
          <View style={styles.texts}>
            <Text variant="display" tone="onBrand" headingLevel={1}>
              {title}
            </Text>
            {detail && (
              <Text variant="strong" tone="onBrand">
                {detail}
              </Text>
            )}
          </View>
          {action}
        </View>
        {children}
      </View>
    </View>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  header: { alignItems: 'center', backgroundColor: colors.brand },
  content: {
    gap: space.l,
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    paddingHorizontal: space.xl,
    paddingBottom: space.xl,
  },
  titleRow: { flexDirection: 'row', alignItems: 'flex-end', gap: space.m },
  texts: { flex: 1 },
}));
