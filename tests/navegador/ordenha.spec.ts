// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { expect, openSample, test, typeLiters } from './apoio';

test('termina a ordenha com o leite da tratada e da parida fora do tanque', async ({ page }) => {
  await openSample(page);
  await page.getByText('9 de 14 vacas').click();
  for (const [name, liters] of [
    ['Veneza', '8,4'],
    ['Serena', '9'],
    ['Graúna', '75'],
  ] as const) {
    await expect(page.getByRole('heading', { name })).toBeVisible();
    await typeLiters(page, liters);
    await page.getByRole('button', { name: 'Próxima' }).click();
  }

  await expect(page.getByText('Faltou a vírgula?')).toBeVisible();
  await page.getByRole('button', { name: 'São 7,5 litros' }).click();

  await expect(page.getByRole('heading', { name: 'Não misture no tanque' })).toBeVisible();
  await expect(page.getByText('Tomou remédio no domingo, 27 de dezembro.')).toBeVisible();
  await expect(page.getByText('Libera na sexta, 1º de janeiro.')).toBeVisible();
  await page.getByRole('button', { name: 'Vou separar o balde' }).click();
  await typeLiters(page, '10');
  await page.getByRole('button', { name: 'Próxima' }).click();

  await expect(page.getByText('O leite ainda é colostro.')).toBeVisible();
  await page.getByRole('button', { name: 'Vou separar o balde' }).click();
  await typeLiters(page, '6');
  await page.getByRole('button', { name: 'Fechar', exact: true }).click();

  await expect(page.getByRole('heading', { name: 'Ordenha da manhã fechada' })).toBeVisible();
  await expect(page.getByText('16 litros de descarte')).toBeVisible();
  await expect(page.getByText('Boneca e Jurema')).toBeVisible();
  await expect(page.getByText(/Estrela caiu 3,\d litros\. Vale olhar\./)).toBeVisible();
});

test('guarda cada vaca na hora: fechar no meio não perde nada', async ({ page }) => {
  await openSample(page, './ordenha');
  await typeLiters(page, '84');
  await page.getByRole('button', { name: 'Próxima' }).click();
  await page.getByRole('button', { name: 'São 8,4 litros' }).click();
  await expect(page.getByRole('heading', { name: 'Serena' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Serena' })).toBeVisible();
  await page.getByRole('button', { name: 'Voltar para a vaca anterior' }).click();
  await expect(page.getByRole('heading', { name: 'Veneza' })).toBeVisible();
  await expect(page.getByText('8,4', { exact: true })).toBeVisible();
});

test('pula uma vaca e volta nela no fechamento', async ({ page }) => {
  await openSample(page, './ordenha');
  await page.getByRole('button', { name: 'Pular' }).click();
  await page.getByRole('button', { name: /Ver a fila/ }).click();
  await expect(page.getByText('Pulada')).toBeVisible();
  await page.getByRole('button', { name: /Veneza/ }).click();
  await typeLiters(page, '9');
  await page.getByRole('button', { name: 'Próxima' }).click();
  await expect(page.getByRole('heading', { name: 'Serena' })).toBeVisible();
});

test('cobra o valor em vez de gravar vazio', async ({ page }) => {
  await openSample(page, './ordenha');
  await page.getByRole('button', { name: 'Próxima' }).click();
  await expect(page.getByText('Digite os litros ou toque em Pular.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Veneza' })).toBeVisible();
});
