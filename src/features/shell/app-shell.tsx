// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ReminderScheduler } from '@/features/reminders/reminder-scheduler';
import { WelcomeScreen } from '@/features/welcome/welcome-screen';
import { HerdBookProvider, notebookKeeper, useKeeperState } from '@/herd-book/herd-book';
import type { KeeperState } from '@/herd-book/notebook-keeper';
import { KeyboardSpace } from '@/platform/keyboard-space';
import { NoticeProvider } from '@/ui/overlay/notice';
import { OverlayHost } from '@/ui/overlay/overlay';
import { FrameSizeProvider } from '@/ui/theme/frame-size';
import { ThemeProvider, themedStyles, useTheme } from '@/ui/theme/theme';

import { LoadFailure } from './load-failure';
import { SaveFailure } from './save-failure';
import { Splash } from './splash';

/** Decide o que mostrar: a abertura, as boas-vindas, o caderno ou o aviso de que ele não abriu. */
export function AppShell({ isReady, children }: { isReady: boolean; children: ReactNode }) {
  const state = useKeeperState();
  const preference = state.status === 'ready' ? state.notebook.settings.theme : 'system';
  return (
    <SafeAreaProvider>
      <ThemeProvider preference={preference}>
        <Frame>
          <KeyboardSpace>
            {isReady ? <Content state={state}>{children}</Content> : <Splash />}
          </KeyboardSpace>
        </Frame>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function Content({ state, children }: { state: KeeperState; children: ReactNode }) {
  switch (state.status) {
    case 'loading':
      return <Splash />;
    case 'failed':
      return (
        <LoadFailure
          onRetry={() => {
            void notebookKeeper.load();
          }}
        />
      );
    case 'blank':
      return (
        <OverlayHost>
          <WelcomeScreen />
        </OverlayHost>
      );
    case 'ready':
      return (
        <HerdBookProvider notebook={state.notebook}>
          <OverlayHost>
            <NoticeProvider>
              {state.hasSaveFailed && <SaveFailure />}
              <ReminderScheduler />
              {children}
            </NoticeProvider>
          </OverlayHost>
        </HerdBookProvider>
      );
  }
}

function Frame({ children }: { children: ReactNode }) {
  const { isDark } = useTheme();
  const styles = useStyles();
  return (
    <FrameSizeProvider style={styles.frame}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      {children}
    </FrameSizeProvider>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  frame: { flex: 1, backgroundColor: colors.background },
}));
