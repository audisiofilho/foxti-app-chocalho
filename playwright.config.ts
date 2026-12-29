// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { defineConfig } from '@playwright/test';

const PORT = 4184;

/** Os testes usam a mesma build que vai para o ar: rode "npm run build" antes. */
export default defineConfig({
  testDir: 'tests/navegador',
  fullyParallel: true,
  workers: 2,
  reporter: 'line',
  use: {
    baseURL: `http://localhost:${PORT}/foxti-app-chocalho/`,
    channel: 'chrome',
    launchOptions: { args: ['--no-proxy-server', '--mute-audio'] },
    locale: 'pt-BR',
    timezoneId: 'America/Fortaleza',
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  },
  webServer: {
    command: `node scripts/previa.mjs ${PORT}`,
    url: `http://localhost:${PORT}/foxti-app-chocalho/`,
    reuseExistingServer: false,
  },
});
