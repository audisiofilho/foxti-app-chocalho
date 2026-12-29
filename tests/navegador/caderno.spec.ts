// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { expect, openSample, test } from './apoio';

test('começa um rebanho do zero e a vaca cadastrada entra na fila', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Começar meu rebanho' }).click();
  await page.getByRole('button', { name: 'Abrir meu caderno' }).click();
  await expect(page.getByText('Escreva um nome para continuar.')).toBeVisible();
  await page.getByLabel('Nome da fazenda ou do sítio').fill('Sítio Boa Esperança');
  await page.getByRole('button', { name: 'Abrir meu caderno' }).click();

  await page.getByRole('button', { name: 'Cadastrar uma vaca' }).click();
  await page.getByLabel('Nome', { exact: true }).fill('Malhada');
  await page.getByLabel('Brinco').fill('12');
  await page.getByRole('radio', { name: 'Está prenhe' }).click();
  await page.getByRole('button', { name: 'Cadastrar', exact: true }).click();
  await expect(page.getByText('Malhada entrou no caderno.')).toBeVisible();
  await expect(page.getByText('Secar', { exact: true })).toBeVisible();

  await page.goto('./ordenha');
  await expect(page.getByRole('heading', { name: 'Malhada' })).toBeVisible();
});

test('guarda uma cópia, apaga tudo e traz de volta', async ({ page }) => {
  await openSample(page, './ajustes/copia');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Guardar uma cópia' }).click();
  const backup = await (await download).path();

  await page.goto('./ajustes');
  await page.getByRole('button', { name: 'Sair do exemplo e começar o meu' }).click();
  await page.getByRole('button', { name: 'Sair do exemplo', exact: true }).click();
  await page.getByRole('button', { name: 'Começar meu rebanho' }).click();
  await page.getByLabel('Nome da fazenda ou do sítio').fill('Vazia');
  await page.getByRole('button', { name: 'Abrir meu caderno' }).click();

  await page.goto('./ajustes/copia');
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Trazer uma cópia de volta' }).click();
  await (await chooser).setFiles(backup);
  await expect(page.getByText('Fazenda Cacimba Nova')).toBeVisible();
  await page.getByRole('button', { name: 'Trocar pela cópia' }).click();
  await expect(page.getByText('9 de 14 vacas')).toBeVisible();
});

test('explica quando o arquivo escolhido não é uma cópia', async ({ page }) => {
  await openSample(page, './ajustes/copia');
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Trazer uma cópia de volta' }).click();
  await (
    await chooser
  ).setFiles({
    name: 'receita.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"bolo":"de milho"}'),
  });
  await expect(page.getByText('Esse arquivo não é uma cópia do Chocalho.')).toBeVisible();
});
