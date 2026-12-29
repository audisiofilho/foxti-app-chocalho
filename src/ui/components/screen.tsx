// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useBackButton } from '@/platform/use-back-button';

import { CONTENT_MAX_WIDTH, TAB_BAR_HEIGHT, space } from '../theme/scale';
import { themedStyles } from '../theme/theme';
import { IconButton } from './icon-button';
import { Text } from './text';

interface ScreenProps {
  title: string;
  /** Botão no canto direito do alto. */
  action?: ReactNode;
  onBack?: () => void;
  /** Fica preso embaixo, sempre à mão. */
  footer?: ReactNode;
  children: ReactNode;
}

/** Tela com voltar, título e conteúdo rolável. */
export function Screen({ title, action, onBack, footer, children }: ScreenProps) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const goBack = useGoBack();
  useBackButton(onBack);
  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <IconButton icon="back" label="Voltar" onPress={onBack ?? goBack} />
        <Text variant="title" headingLevel={1} style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {action}
      </View>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          { paddingBottom: (footer ? space.xl : insets.bottom) + space.huge },
        ]}
      >
        {children}
      </ScrollView>
      {footer && (
        <View style={[styles.footer, { paddingBottom: insets.bottom + space.m }]}>{footer}</View>
      )}
    </View>
  );
}

/** Tela aberta direto pelo endereço não tem para onde voltar: vai para Hoje. */
export function useGoBack(): () => void {
  const router = useRouter();
  return () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };
}

/** Conteúdo das abas, que passa por baixo da barra. */
export function TabScroll({ header, children }: { header?: ReactNode; children: ReactNode }) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={styles.screen}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingBottom: insets.bottom + TAB_BAR_HEIGHT + space.huge }}
    >
      {header}
      <View style={styles.content}>{children}</View>
    </ScrollView>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  screen: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    minHeight: 64,
    alignSelf: 'center',
    paddingHorizontal: space.s,
  },
  title: { flex: 1 },
  content: {
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: space.xl,
  },
  footer: {
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: space.xl,
    paddingTop: space.m,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
}));
