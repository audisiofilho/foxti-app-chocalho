// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { SharedFile } from './share-file';

const DOWNLOAD_GRACE_MILLISECONDS = 30_000;

/** No navegador, o arquivo é baixado. */
export async function shareFile({ name, mimeType, content }: SharedFile): Promise<void> {
  const parts = typeof content === 'string' ? content : new Uint8Array(content);
  const address = URL.createObjectURL(new Blob([parts], { type: mimeType }));
  const link = document.createElement('a');
  link.href = address;
  link.download = name;
  link.click();
  setTimeout(() => {
    URL.revokeObjectURL(address);
  }, DOWNLOAD_GRACE_MILLISECONDS);
}

/** Abre a janela de imprimir, que em qualquer navegador também salva em PDF. */
export async function sharePage(html: string, name: string): Promise<void> {
  const frame = document.createElement('iframe');
  frame.title = name;
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0;visibility:hidden';
  frame.srcdoc = html;
  await new Promise((resolve) => {
    frame.onload = resolve;
    document.body.append(frame);
  });
  const page = frame.contentWindow;
  if (!page) throw new Error('O navegador não abriu a página para imprimir.');
  page.onafterprint = () => {
    frame.remove();
  };
  page.focus();
  page.print();
}
