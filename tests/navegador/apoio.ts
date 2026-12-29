// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { test as base, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

/** Terça-feira, 29 de dezembro de 2026, na hora da primeira ordenha. */
const MILKING_TIME = '2026-12-29T05:40:00-03:00';

/** Toda página é vigiada: erro no console ou pedido a servidor de fora reprova o teste. */
export const test = base.extend<{ page: Page }>({
  page: async ({ baseURL, page }, use) => {
    const problems: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(`console: ${message.text()}`);
    });
    page.on('pageerror', (error) => problems.push(`erro: ${error.message}`));
    page.on('request', (request) => {
      const isLocal = [new URL(baseURL ?? '').origin, 'data:', 'blob:'].some((origin) =>
        request.url().startsWith(origin),
      );
      if (!isLocal) problems.push(`pedido de fora: ${request.url()}`);
    });
    await page.clock.install({ time: MILKING_TIME });
    await use(page);
    expect(problems).toEqual([]);
  },
});

export { expect };

/** Abre o endereço já com o rebanho de exemplo no aparelho. */
export async function openSample(page: Page, address = './'): Promise<void> {
  await page.goto(address);
  await page.getByRole('button', { name: 'Ver com um rebanho de exemplo' }).click();
  await expect(page.getByRole('button', { name: 'Ver com um rebanho de exemplo' })).toBeHidden();
}

/** Digita os litros nas teclas da tela. */
export async function typeLiters(page: Page, liters: string): Promise<void> {
  for (const digit of liters) {
    await page
      .getByRole('button', { name: digit === ',' ? 'Vírgula' : digit, exact: true })
      .click();
  }
}
