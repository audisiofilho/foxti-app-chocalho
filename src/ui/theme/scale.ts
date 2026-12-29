// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { TextStyle } from 'react-native';

export const fonts = {
  regular: 'Signika-Regular',
  semiBold: 'Signika-SemiBold',
  bold: 'Signika-Bold',
} as const;

export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 20, xxl: 28, huge: 40 } as const;

export const radius = { small: 10, medium: 14, large: 20 } as const;

/** Dedo com luva, molhado ou com pressa: nada no curral é menor que isto. */
export const touchSize = { minimum: 48, regular: 56, corral: 64 } as const;

export const TAB_BAR_HEIGHT = 76;

/** Em tela larga, o conteúdo para de esticar aqui. */
export const CONTENT_MAX_WIDTH = 640;

export const textVariants = {
  caption: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 20 },
  body: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 24 },
  strong: { fontFamily: fonts.semiBold, fontSize: 17, lineHeight: 24 },
  item: { fontFamily: fonts.bold, fontSize: 21, lineHeight: 25 },
  section: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 24 },
  title: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 32 },
  display: { fontFamily: fonts.bold, fontSize: 40, lineHeight: 42 },
} as const satisfies Record<string, TextStyle>;

export type TextVariant = keyof typeof textVariants;
