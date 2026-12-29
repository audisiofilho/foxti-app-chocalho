// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { strToU8, zipSync } from 'fflate';

import type { HerdReport, ReportCell, ReportTable } from './herd-report';
import { escapeHtml as escapeXml } from './report-html';

const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const MAIN = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const RELATIONSHIPS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const PACKAGE = 'http://schemas.openxmlformats.org/package/2006';
const CONTENT = 'application/vnd.openxmlformats-officedocument.spreadsheetml';

const LONGEST_SHEET_NAME = 31;
const NARROWEST_COLUMN = 10;
const HEADER_STYLE = 1;

/** Planilha do Excel, uma aba por tabela, com o cabeçalho preso no alto. */
export function renderReportWorkbook({ tables }: HerdReport): Uint8Array {
  const names = tables.map(({ title }) => title.slice(0, LONGEST_SHEET_NAME));
  const files: Record<string, string> = {
    '[Content_Types].xml': contentTypes(tables.length),
    '_rels/.rels': `${XML}<Relationships xmlns="${PACKAGE}/relationships"><Relationship Id="rId1" Type="${RELATIONSHIPS}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': workbook(names),
    'xl/_rels/workbook.xml.rels': workbookRelationships(tables.length),
    'xl/styles.xml': styles(),
  };
  tables.forEach((table, index) => {
    files[`xl/worksheets/sheet${index + 1}.xml`] = worksheet(table);
  });
  return zipSync(
    Object.fromEntries(Object.entries(files).map(([path, xml]) => [path, strToU8(xml)])),
  );
}

function contentTypes(sheetCount: number): string {
  const sheets = numbersUpTo(sheetCount)
    .map(
      (number) =>
        `<Override PartName="/xl/worksheets/sheet${number}.xml" ContentType="${CONTENT}.worksheet+xml"/>`,
    )
    .join('');
  return `${XML}<Types xmlns="${PACKAGE}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${CONTENT}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${CONTENT}.styles+xml"/>${sheets}</Types>`;
}

function workbook(names: readonly string[]): string {
  const sheets = names
    .map(
      (name, index) =>
        `<sheet name="${escapeXml(name)}" sheetId="${index + 1}" r:id="rId${index + 1}"/>`,
    )
    .join('');
  return `${XML}<workbook xmlns="${MAIN}" xmlns:r="${RELATIONSHIPS}"><sheets>${sheets}</sheets></workbook>`;
}

function workbookRelationships(sheetCount: number): string {
  const sheets = numbersUpTo(sheetCount)
    .map(
      (number) =>
        `<Relationship Id="rId${number}" Type="${RELATIONSHIPS}/worksheet" Target="worksheets/sheet${number}.xml"/>`,
    )
    .join('');
  return `${XML}<Relationships xmlns="${PACKAGE}/relationships">${sheets}<Relationship Id="rId${sheetCount + 1}" Type="${RELATIONSHIPS}/styles" Target="styles.xml"/></Relationships>`;
}

/** Estilo 0 é o comum. Estilo 1 é o cabeçalho: negrito em fundo amarelo. */
function styles(): string {
  return `${XML}<styleSheet xmlns="${MAIN}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFC814"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf xfId="0"/><xf xfId="0" fontId="1" fillId="2" applyFont="1" applyFill="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
}

function worksheet({ columns, emptyText, rows }: ReportTable): string {
  const body = rows.length > 0 ? rows : [[emptyText]];
  const widths = columns
    .map((column, index) => {
      const longest = Math.max(
        column.length,
        ...body.map((row) => String(row[index] ?? '').length),
        NARROWEST_COLUMN,
      );
      return `<col min="${index + 1}" max="${index + 1}" width="${longest + 2}" customWidth="1"/>`;
    })
    .join('');
  const lines = [
    sheetRow(columns, 1, HEADER_STYLE),
    ...body.map((row, index) => sheetRow(row, index + 2, 0)),
  ].join('');
  return `${XML}<worksheet xmlns="${MAIN}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${widths}</cols><sheetData>${lines}</sheetData></worksheet>`;
}

function sheetRow(cells: readonly ReportCell[], row: number, style: number): string {
  const written = cells
    .map((cell, index) => {
      const place = `r="${String.fromCharCode(65 + index)}${row}" s="${style}"`;
      return typeof cell === 'number'
        ? `<c ${place}><v>${cell}</v></c>`
        : `<c ${place} t="inlineStr"><is><t>${escapeXml(cell)}</t></is></c>`;
    })
    .join('');
  return `<row r="${row}">${written}</row>`;
}

function numbersUpTo(count: number): number[] {
  return Array.from({ length: count }, (_, index) => index + 1);
}
