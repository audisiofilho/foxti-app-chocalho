// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { getDocumentAsync } from 'expo-document-picker';
import { File } from 'expo-file-system';

/** O texto do arquivo escolhido. Nulo se a pessoa desistiu. */
export async function openTextFile(): Promise<string | null> {
  const { assets } = await getDocumentAsync({ type: ['application/json', 'text/plain', '*/*'] });
  const [document] = assets ?? [];
  if (!document) return null;
  // No navegador vem o próprio arquivo. No celular, uma cópia dele no aparelho.
  return document.file ? document.file.text() : new File(document.uri).text();
}
