// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { expect, openSample, test } from './apoio';

test('seca a vaca com um toque e desfaz', async ({ page }) => {
  await openSample(page);
  await page.getByRole('button', { name: 'Secou' }).click();
  await expect(page.getByText('Secou: Pintada.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Pintada' })).toBeHidden();
  await page.getByRole('button', { name: 'Desfazer' }).click();
  await expect(page.getByRole('link', { name: 'Pintada' })).toBeVisible();
});

test('adia o aviso e ele sai de hoje', async ({ page }) => {
  await openSample(page);
  await page.getByRole('button', { name: 'Adiar' }).first().click();
  await page.getByRole('button', { name: 'Daqui a 3 dias' }).click();
  await expect(page.getByText('O chocalho avisa de novo na sexta.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Secou' })).toBeHidden();
});

test('anota o parto, cadastra a cria e a mãe entra na ordenha', async ({ page }) => {
  await openSample(page);
  await page.getByRole('button', { name: 'Pariu' }).click();
  await page.getByRole('button', { name: 'Registrar', exact: true }).click();
  await expect(page.getByText('Diga se a cria é fêmea ou macho.')).toBeVisible();
  await page.getByRole('radio', { name: 'Fêmea' }).click();
  await page.getByLabel('Nome da cria').fill('Alvorada');
  await page.getByRole('button', { name: 'Registrar', exact: true }).click();
  await expect(page.getByText('Pariu: Baronesa.')).toBeVisible();

  await page.getByRole('link', { name: 'Rebanho' }).click();
  await page.getByLabel('Procurar por nome ou brinco').fill('alvo');
  await page.getByRole('link', { name: /Alvorada/ }).click();
  await expect(page.getByRole('heading', { name: 'Alvorada' })).toBeVisible();
  await page.getByRole('link', { name: 'Filha da Baronesa' }).click();
  await expect(page.getByText('Não misture no tanque')).toBeVisible();
});

test('não sugere carência: sem o número da bula, não anota o remédio', async ({ page }) => {
  await openSample(page, './registrar?acontecimento=tomou-remedio&animal=mimosa');
  await page.getByRole('radio', { name: 'Tem', exact: true }).click();
  await expect(page.getByLabel('Quantos dias?')).toHaveValue('');
  await page.getByRole('button', { name: 'Registrar', exact: true }).click();
  await expect(page.getByText('Diga os dias de carência.')).toBeVisible();
  await page.getByLabel('Quantos dias?').fill('4');
  await page.getByRole('button', { name: 'Registrar', exact: true }).click();
  await expect(page.getByText('Tomou remédio: Mimosa.')).toBeVisible();
});

test('corrigir a data da cobertura refaz os avisos', async ({ page }) => {
  await openSample(page, './vaca?id=mimosa');
  await expect(page.getByText('19 de setembro', { exact: true })).toBeVisible();
  await page
    .getByRole('link', { name: /Inseminou/ })
    .first()
    .click();
  await page.getByRole('button', { name: '8 de dezembro' }).click();
  await page.getByRole('button', { name: '10 de dezembro de 2026' }).click();
  await page.getByRole('button', { name: 'Guardar a correção' }).click();
  await expect(page.getByText('Anotação corrigida. Os avisos foram refeitos.')).toBeVisible();
  await expect(page.getByText('21 de setembro', { exact: true })).toBeVisible();
});
