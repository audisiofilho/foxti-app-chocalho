// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import AxeBuilder from '@axe-core/playwright';

import { expect, openSample, test } from './apoio';

const ADDRESSES = [
  './',
  './ordenha',
  './rebanho',
  './rebanho?ver=roda',
  './numeros',
  './vaca?id=estrela',
  './registrar',
  './registrar?acontecimento=pariu&animal=baronesa',
  './registrar?acontecimento=vacinou',
  './animal',
  './ajustes',
  './ajustes/ferro',
  './ajustes/ordenha',
  './ajustes/aviso',
  './ajustes/prazos',
  './ajustes/relatorio',
  './ajustes/copia',
];

for (const address of ADDRESSES) {
  test(`${address} abre direto, cabe em 360 px e é acessível`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await openSample(page, address);
    await expect(page.getByRole('heading').first()).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      const { violations } = await new AxeBuilder({ page }).analyze();
      const serious = violations.filter(
        ({ impact }) => impact === 'serious' || impact === 'critical',
      );
      expect(
        serious.map(({ id, nodes }) => `${colorScheme} ${id}: ${nodes[0]?.html.slice(0, 160)}`),
      ).toEqual([]);
    }
  });
}

test('endereço errado explica e leva para o aplicativo', async ({ page, request }) => {
  const response = await request.get('./nao-existe');
  expect(response.status()).toBe(404);
  expect(await response.text()).toContain('<title>');
  await openSample(page);
  await expect(page.getByText('Fazenda Cacimba Nova')).toBeVisible();
});

test('no computador, mostra o aparelho ao lado do instalador', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openSample(page);
  await expect(page.getByRole('link', { name: 'Baixar para Android' })).toHaveAttribute(
    'href',
    'https://github.com/audisiofilho/foxti-app-chocalho/releases/latest',
  );
  await page.getByRole('button', { name: 'Adiar' }).first().click();
  const sheet = await page.getByRole('dialog').boundingBox();
  expect(sheet?.width).toBeLessThanOrEqual(390);
});

test('no computador, dá para digitar os litros no teclado', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openSample(page, './ordenha');
  await page.keyboard.type('9,3');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Serena' })).toBeVisible();
});
