// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { File, Paths } from 'expo-file-system';
import { printToFileAsync } from 'expo-print';
import { shareAsync } from 'expo-sharing';

export interface SharedFile {
  name: string;
  mimeType: string;
  content: string | Uint8Array;
}

/** Abre o compartilhar do celular: WhatsApp, e-mail, Drive, o que a pessoa usar. */
export async function shareFile({ name, mimeType, content }: SharedFile): Promise<void> {
  const file = new File(Paths.cache, name);
  file.create({ overwrite: true });
  await file.write(content);
  await shareAsync(file.uri, { mimeType, dialogTitle: name });
}

/** Transforma a página em PDF e compartilha com um nome que se entende. */
export async function sharePage(html: string, name: string): Promise<void> {
  const { uri } = await printToFileAsync({ html });
  const file = new File(Paths.cache, `${name}.pdf`);
  if (file.exists) file.delete();
  await new File(uri).move(file);
  await shareAsync(file.uri, { mimeType: 'application/pdf', dialogTitle: file.name });
}
