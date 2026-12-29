// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { StyleSheet, Text as NativeText } from 'react-native';
import type { TextProps as NativeTextProps } from 'react-native';

import { textVariants } from '../theme/scale';
import type { TextVariant } from '../theme/scale';
import { useTheme } from '../theme/theme';
import type { ThemeColors } from '../theme/colors';

/** Letra grande do aparelho é respeitada, até o ponto em que a tela ainda cabe. */
const LARGEST_FONT_SCALE = 1.3;

export type TextTone = 'ink' | 'soft' | 'danger' | 'onBrand' | 'onAction' | 'onDanger' | 'onTag';

const TONE_COLORS: Readonly<Record<TextTone, keyof ThemeColors>> = {
  ink: 'ink',
  soft: 'inkSoft',
  danger: 'dangerText',
  onBrand: 'onBrand',
  onAction: 'onAction',
  onDanger: 'onDanger',
  onTag: 'onTag',
};

interface TextProps extends NativeTextProps {
  variant?: TextVariant;
  tone?: TextTone;
  /** Vira título de verdade para quem usa leitor de tela. */
  headingLevel?: 1 | 2 | 3;
}

export function Text({ variant = 'body', tone = 'ink', headingLevel, style, ...props }: TextProps) {
  const { colors } = useTheme();
  const heading = headingLevel && { role: 'heading' as const, 'aria-level': headingLevel };
  return (
    <NativeText
      maxFontSizeMultiplier={LARGEST_FONT_SCALE}
      {...heading}
      {...props}
      style={[styles.tight, textVariants[variant], { color: colors[TONE_COLORS[tone]] }, style]}
    />
  );
}

// O Android põe folga em cima e embaixo da letra. Sem ela, número grande fica no meio como no navegador.
const styles = StyleSheet.create({ tight: { includeFontPadding: false } });
