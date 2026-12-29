// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import { StyleSheet, useColorScheme } from 'react-native';
import type { ImageStyle, TextStyle, ViewStyle } from 'react-native';

import type { ThemePreference } from '@/domain/herd/farm-settings';

import { darkColors, lightColors } from './colors';
import type { ThemeColors } from './colors';

export interface Theme {
  colors: ThemeColors;
  isDark: boolean;
}

const lightTheme: Theme = { colors: lightColors, isDark: false };
const darkTheme: Theme = { colors: darkColors, isDark: true };

const ThemeContext = createContext<Theme>(lightTheme);

export function ThemeProvider({
  preference,
  children,
}: {
  preference: ThemePreference;
  children: ReactNode;
}) {
  const systemScheme = useColorScheme();
  const scheme = preference === 'system' ? systemScheme : preference;
  return <ThemeContext value={scheme === 'dark' ? darkTheme : lightTheme}>{children}</ThemeContext>;
}

export function useTheme(): Theme {
  return useContext(ThemeContext);
}

type NamedStyles = Record<string, ViewStyle | TextStyle | ImageStyle>;

/** Cria os estilos do componente uma vez por tema. Na tela, use o que esta função devolve. */
export function themedStyles<Styles extends NamedStyles>(
  create: (theme: Theme) => Styles,
): () => Styles {
  const light = StyleSheet.create(create(lightTheme));
  const dark = StyleSheet.create(create(darkTheme));
  return function useStyles() {
    return useTheme().isDark ? dark : light;
  };
}
