// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';

import { createSampleNotebook } from '@/sample/sample-notebook';
import { day } from '@/testing/herd-builders';

import { BackupError, backupFileName, readBackup, writeBackup } from './backup';
import type { BackupProblem } from './backup';

const today = day('2026-12-29');
const notebook = createSampleNotebook(today, 'morning');
const content = writeBackup(notebook, today);

const problemOf = (text: string): BackupProblem | null => {
  try {
    readBackup(text);
    return null;
  } catch (error) {
    if (error instanceof BackupError) return error.problem;
    throw error;
  }
};

const withNotebook = (changes: object) => {
  const file = JSON.parse(content) as { notebook: object };
  return JSON.stringify({ ...file, notebook: { ...file.notebook, ...changes } });
};

describe('cópia de segurança', () => {
  it('traz de volta o caderno inteiro, igual', () => {
    expect(readBackup(content)).toEqual(notebook);
  });

  it('recusa arquivo que não é do Chocalho', () => {
    expect(problemOf('oi, tudo bem?')).toBe('notBackup');
    expect(problemOf('[]')).toBe('notBackup');
    expect(problemOf('{"app":"outro","version":1}')).toBe('notBackup');
  });

  it('explica quando a cópia é de um aplicativo mais novo', () => {
    expect(problemOf('{"app":"chocalho","version":2,"notebook":{}}')).toBe('newerVersion');
  });

  it('não aceita cópia estragada, nem que falte só um pedaço', () => {
    expect(problemOf(withNotebook({ animals: 'sumiu' }))).toBe('damaged');
    expect(problemOf(withNotebook({ events: [{ type: 'voou', id: 'a' }] }))).toBe('damaged');
    expect(problemOf(withNotebook({ decisions: [{ taskId: 'a', postponedTo: '31/12' }] }))).toBe(
      'damaged',
    );
    expect(problemOf(content.slice(0, -40))).toBe('notBackup');
  });

  it('dá ao arquivo um nome que se entende depois', () => {
    expect(backupFileName("Sítio Pau d'Arco", today)).toBe(
      'chocalho-sitio-pau-d-arco-2026-12-29.json',
    );
    expect(backupFileName('', today)).toBe('chocalho-rebanho-2026-12-29.json');
  });
});
