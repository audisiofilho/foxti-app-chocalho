// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

import signikaBold from '@/assets/fonts/Signika-Bold.ttf';
import signikaRegular from '@/assets/fonts/Signika-Regular.ttf';
import signikaSemiBold from '@/assets/fonts/Signika-SemiBold.ttf';
import { AppShell } from '@/features/shell/app-shell';
import { notebookKeeper } from '@/herd-book/herd-book';
import { Showcase } from '@/showcase/showcase';
import { fonts } from '@/ui/theme/scale';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [areFontsReady] = useFonts({
    [fonts.regular]: signikaRegular,
    [fonts.semiBold]: signikaSemiBold,
    [fonts.bold]: signikaBold,
  });
  useEffect(() => {
    void notebookKeeper.load();
  }, []);
  useEffect(() => {
    if (areFontsReady) SplashScreen.hide();
  }, [areFontsReady]);
  return (
    <Showcase>
      <AppShell isReady={areFontsReady}>
        <Stack screenOptions={{ headerShown: false }} />
      </AppShell>
    </Showcase>
  );
}
