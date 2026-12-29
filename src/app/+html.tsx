// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import type { ReactNode } from 'react';

import { darkColors, lightColors } from '@/ui/theme/colors';

const BASE_PATH = process.env.EXPO_BASE_URL ?? '';
const SITE = 'https://audisiofilho.github.io/foxti-app-chocalho';
const TITLE = 'Chocalho: o caderno do rebanho que toca na hora certa';
const DESCRIPTION =
  'Aplicativo para quem tira leite. Anota no curral, sem internet, e avisa a hora de secar, ' +
  'inseminar, fazer o toque e vacinar.';

const FIRST_PAINT = `
  body { background: ${lightColors.brand}; }
  @media (prefers-color-scheme: dark) { body { background: ${darkColors.brand}; } }
  :focus-visible { outline: 3px solid ${lightColors.milk}; outline-offset: 2px; }
`;

/** A página em volta do aplicativo. Só roda na hora de gerar a demonstração. */
export default function RootHtml({ children }: { children: ReactNode }) {
  const { headNodes, bodyNodes, htmlAttributes, bodyAttributes } = useServerDocumentContext();
  return (
    <html {...htmlAttributes} lang="pt-BR">
      <head>
        <meta charSet="utf-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content"
        />
        <meta name="description" content={DESCRIPTION} />
        <meta name="author" content="FoxTI" />
        <meta
          name="copyright"
          content="© 2026 Audisio Filho (FoxTI). Todos os direitos reservados."
        />
        <meta
          name="theme-color"
          content={lightColors.brand}
          media="(prefers-color-scheme: light)"
        />
        <meta name="theme-color" content={darkColors.brand} media="(prefers-color-scheme: dark)" />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content="pt_BR" />
        <meta property="og:site_name" content="Chocalho" />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:url" content={`${SITE}/`} />
        <meta property="og:image" content={`${SITE}/compartilhar.png`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <link rel="icon" href={`${BASE_PATH}/favicon.svg`} type="image/svg+xml" />
        <link rel="icon" href={`${BASE_PATH}/favicon.png`} sizes="48x48" type="image/png" />
        <link rel="apple-touch-icon" href={`${BASE_PATH}/icone-180.png`} />
        <link rel="manifest" href={`${BASE_PATH}/manifest.webmanifest`} />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: FIRST_PAINT }} />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
