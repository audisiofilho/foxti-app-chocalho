// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { CivilDate } from '../civil-date';
import type { HerdNotebook } from '../herd/herd-notebook';
import { DamagedDataError, asRecord } from './decoder';
import { notebookDecoder } from './notebook-decoder';

const APP_NAME = 'chocalho';
const BACKUP_VERSION = 1;

export type BackupProblem = 'notBackup' | 'newerVersion' | 'damaged';

export class BackupError extends Error {
  constructor(readonly problem: BackupProblem) {
    super(`A cópia de segurança não abriu: ${problem}.`);
    this.name = 'BackupError';
  }
}

export function writeBackup(notebook: HerdNotebook, exportedOn: CivilDate): string {
  return JSON.stringify({ app: APP_NAME, version: BACKUP_VERSION, exportedOn, notebook });
}

/** Confere o arquivo inteiro antes de trocar qualquer coisa no aparelho. */
export function readBackup(content: string): HerdNotebook {
  const file = parseFile(content);
  if (file.app !== APP_NAME || typeof file.version !== 'number') {
    throw new BackupError('notBackup');
  }
  if (file.version > BACKUP_VERSION) throw new BackupError('newerVersion');
  try {
    return notebookDecoder(file.notebook, 'notebook');
  } catch (error) {
    if (error instanceof DamagedDataError) throw new BackupError('damaged');
    throw error;
  }
}

/** Nome que ainda se entende daqui a um ano: chocalho-fazenda-boa-vista-2026-12-29.json. */
export function backupFileName(farmName: string, exportedOn: CivilDate): string {
  return `chocalho-${fileNamePart(farmName)}-${exportedOn}.json`;
}

export function fileNamePart(text: string): string {
  const simple = text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return simple === '' ? 'rebanho' : simple;
}

function parseFile(content: string): Record<string, unknown> {
  try {
    return asRecord(JSON.parse(content), 'arquivo');
  } catch {
    throw new BackupError('notBackup');
  }
}
