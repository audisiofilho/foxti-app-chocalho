// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

// Desenha ícones, abertura, imagem de compartilhamento e QR Code a partir do ferro do chocalho.
// Precisa do Chrome ou do navegador do Playwright: npx playwright install chromium

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import { chromium } from '@playwright/test';
import ts from 'typescript';
import { renderSVG } from 'uqr';

const SUN = '#FFC814';
const EMBER = '#FFCB3D';
const IRON = '#121B3A';

const DEMO_ADDRESS = 'https://audisiofilho.github.io/foxti-app-chocalho/';

const root = new URL('../', import.meta.url);
const { ferroShapes, FERRO_FRAME } = await importTypeScript('src/ui/ferro/ferro-shapes.ts');

async function importTypeScript(path) {
  const source = await readFile(new URL(path, root), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ESNext },
  });
  return import(`data:text/javascript,${encodeURIComponent(outputText)}`);
}

function ferro(name, { color, thickness = 4, size = '100%' }) {
  const paths = ferroShapes[name].map((path) => `<path d="${path}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${FERRO_FRAME} ${FERRO_FRAME}" fill="none" stroke="${color}" stroke-width="${thickness}" stroke-linejoin="round">${paths}</svg>`;
}

/** Quadrado com o sino no meio. A folga muda com o recorte que cada sistema faz. */
function tile({ background = 'transparent', color, bellRatio, cornerRatio = 0, thickness = 3.4 }) {
  return ({ width }) =>
    `<div style="width:${width}px;height:${width}px;display:grid;place-items:center;background:${background};border-radius:${width * cornerRatio}px"><div style="width:${width * bellRatio}px;height:${width * bellRatio}px">${ferro('bell', { color, thickness })}</div></div>`;
}

const font = async (weight) =>
  (await readFile(new URL(`assets/fonts/Signika-${weight}.ttf`, root))).toString('base64');
const fontFaces = `
  @font-face { font-family: Signika; font-weight: 600; src: url(data:font/ttf;base64,${await font('SemiBold')}); }
  @font-face { font-family: Signika; font-weight: 700; src: url(data:font/ttf;base64,${await font('Bold')}); }
`;

const FERROS_ON_CARD = ['calving', 'heat', 'mating', 'pregnant', 'dryOff', 'vaccination', 'milk'];

const shareCard = () => `
  <div style="width:1200px;height:630px;display:flex;align-items:center;gap:56px;padding:0 84px;background:${SUN};color:${IRON};font-family:Signika;box-sizing:border-box">
    <div style="flex:1">
      <div style="font-size:124px;font-weight:700;line-height:1">Chocalho</div>
      <div style="font-size:44px;font-weight:600;line-height:1.18;margin-top:22px;max-width:640px">O caderno do rebanho que toca quando a vaca precisa de você.</div>
      <div style="display:flex;gap:26px;margin-top:64px">${FERROS_ON_CARD.map((name) => ferro(name, { color: IRON, size: 60 })).join('')}</div>
    </div>
    <div style="width:380px;height:380px;transform:rotate(9deg)">${ferro('bell', { color: IRON, thickness: 2.9 })}</div>
  </div>`;

const IMAGES = [
  {
    path: 'public/favicon.png',
    width: 48,
    draw: tile({ background: SUN, color: IRON, bellRatio: 0.82, cornerRatio: 0.2, thickness: 4.4 }),
  },
  {
    path: 'public/icone-180.png',
    width: 180,
    draw: tile({ background: SUN, color: IRON, bellRatio: 0.68 }),
  },
  {
    path: 'public/icone-192.png',
    width: 192,
    draw: tile({ background: SUN, color: IRON, bellRatio: 0.72, cornerRatio: 0.22 }),
  },
  {
    path: 'public/icone-512.png',
    width: 512,
    draw: tile({ background: SUN, color: IRON, bellRatio: 0.72, cornerRatio: 0.22 }),
  },
  {
    path: 'public/icone-recortavel-512.png',
    width: 512,
    draw: tile({ background: SUN, color: IRON, bellRatio: 0.54 }),
  },
  {
    path: 'assets/images/icone.png',
    width: 1024,
    draw: tile({ background: SUN, color: IRON, bellRatio: 0.68 }),
  },
  {
    path: 'assets/images/icone-frente.png',
    width: 1024,
    draw: tile({ color: IRON, bellRatio: 0.48 }),
  },
  {
    path: 'assets/images/icone-uma-cor.png',
    width: 1024,
    draw: tile({ color: '#FFFFFF', bellRatio: 0.48 }),
  },
  {
    path: 'assets/images/aviso.png',
    width: 96,
    draw: tile({ color: '#FFFFFF', bellRatio: 0.92, thickness: 4.4 }),
  },
  {
    path: 'assets/images/abertura.png',
    width: 512,
    draw: tile({ color: IRON, bellRatio: 1, thickness: 2.7 }),
  },
  {
    path: 'assets/images/abertura-noite.png',
    width: 512,
    draw: tile({ color: EMBER, bellRatio: 1, thickness: 2.7 }),
  },
  { path: 'public/compartilhar.png', width: 1200, height: 630, draw: shareCard },
];

async function openBrowser() {
  const args = ['--no-proxy-server'];
  return chromium.launch({ channel: 'chrome', args }).catch(() => chromium.launch({ args }));
}

await mkdir(new URL('assets/images/', root), { recursive: true });
const browser = await openBrowser();
const page = await browser.newPage();
for (const { path, width, height = width, draw } of IMAGES) {
  await page.setViewportSize({ width, height });
  await page.setContent(
    `<style>${fontFaces} body { margin: 0 } svg { display: block }</style>${draw({ width })}`,
  );
  await page.evaluate('document.fonts.ready');
  await page.screenshot({ path: fileURLToPath(new URL(path, root)), omitBackground: true });
}
await browser.close();

const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${SUN}"/><g transform="translate(8 7)" fill="none" stroke="${IRON}" stroke-width="4.2" stroke-linejoin="round">${ferroShapes.bell.map((path) => `<path d="${path}"/>`).join('')}</g></svg>\n`;
await writeFile(new URL('public/favicon.svg', root), favicon);
const qrCode = renderSVG(DEMO_ADDRESS, { blackColor: IRON, whiteColor: '#FFFFFF', border: 2 });
await writeFile(new URL('public/qr.svg', root), `${qrCode}\n`);

console.log(`${IMAGES.length + 2} imagens desenhadas.`);
