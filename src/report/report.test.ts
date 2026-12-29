// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { strFromU8, unzipSync } from 'fflate';
import { describe, expect, it } from 'vitest';

import { createSampleNotebook } from '@/sample/sample-notebook';
import { day } from '@/testing/herd-builders';

import { buildHerdReport } from './herd-report';
import { renderReportHtml } from './report-html';
import { renderReportWorkbook } from './report-workbook';

const today = day('2026-12-29');
const notebook = createSampleNotebook(today, 'morning');
const report = buildHerdReport(notebook, today);

const tableCalled = (title: string) => report.tables.find((table) => table.title === title);

describe('relatório para o veterinário', () => {
  it('traz a situação de cada vaca, sem bezerra nem macho', () => {
    const table = tableCalled('Vacas e novilhas');
    const rowOf = (name: string) => table?.rows.find((row) => row[1] === name);
    expect(table?.rows).toHaveLength(19);
    expect(rowOf('Estrela')).toEqual([
      '104',
      'Estrela',
      'Girolando',
      'Prenhe',
      '19/07/2026',
      '12/10/2026',
      '24/07/2027',
      expect.any(Number),
    ]);
    expect(rowOf('Baronesa')?.[3]).toBe('Seca, prenhe');
    expect(rowOf('Garoa')).toBeUndefined();
  });

  it('mostra o dia em que o leite da tratada libera', () => {
    expect(tableCalled('Remédios dos últimos 90 dias')?.rows).toEqual([
      ['27/12/2026', 'Boneca (121)', 'Pomada para mastite', 4, '01/01/2027'],
    ]);
  });

  it('junta a vacina do rebanho em uma linha só', () => {
    const rows = tableCalled('Para fazer nos próximos 30 dias')?.rows ?? [];
    expect(rows.filter((row) => row[2] === 'Repetir a vacina Raiva')).toEqual([
      ['03/01/2027', '19 animais', 'Repetir a vacina Raiva'],
    ]);
  });

  it('avisa que o rebanho é de exemplo', () => {
    expect(renderReportHtml(report)).toContain('dados inventados');
    const real = { ...notebook, settings: { ...notebook.settings, isSample: false } };
    expect(renderReportHtml(buildHerdReport(real, today))).not.toContain('dados inventados');
  });

  it('não deixa um nome quebrar a página', () => {
    const html = renderReportHtml({ ...report, farmName: 'Sítio <b>do Zé</b>' });
    expect(html).toContain('Sítio &lt;b&gt;do Zé&lt;/b&gt;');
  });
});

describe('planilha', () => {
  const files = unzipSync(renderReportWorkbook(report));
  const read = (path: string) => strFromU8(files[path] ?? new Uint8Array());

  it('tem uma aba para cada tabela, com nome que o Excel aceita', () => {
    const names = [...read('xl/workbook.xml').matchAll(/<sheet name="([^"]+)"/g)].map(
      ([, name]) => name ?? '',
    );
    expect(names).toHaveLength(report.tables.length);
    expect(names.every((name) => name.length <= 31)).toBe(true);
  });

  it('guarda litros como número, para a soma funcionar', () => {
    const sheet = read('xl/worksheets/sheet1.xml');
    expect(sheet).toMatch(/<c r="H\d+" s="0"><v>\d+(\.\d+)?<\/v><\/c>/);
    expect(sheet).toContain('<t>Estrela</t>');
  });
});
