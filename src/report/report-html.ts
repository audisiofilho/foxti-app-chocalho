// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { BRAND_FRAME, pathOf } from '@/domain/farm-brand/farm-brand';
import type { FarmBrand } from '@/domain/farm-brand/farm-brand';
import { fullDate } from '@/texts/dates';
import { formatNumber } from '@/texts/quantities';

import type { HerdReport, ReportCell, ReportTable } from './herd-report';

const STYLE = `
  @page { size: A4; margin: 14mm 12mm; }
  * { box-sizing: border-box; }
  body { margin: 0; color: #121B3A; font: 10pt/1.35 Signika, "Segoe UI", Roboto, sans-serif; }
  header { display: flex; align-items: center; gap: 5mm; padding-bottom: 4mm; border-bottom: 1.2mm solid #FFC814; }
  h1 { margin: 0; font-size: 20pt; line-height: 1.1; }
  header p { margin: 1mm 0 0; }
  .summary { display: flex; flex-wrap: wrap; gap: 3mm 9mm; margin: 5mm 0 2mm; }
  .summary b { display: block; font-size: 17pt; line-height: 1; }
  h2 { margin: 7mm 0 2mm; font-size: 13pt; break-after: avoid; }
  table { width: 100%; border-collapse: collapse; font-size: 9pt; }
  thead { display: table-header-group; }
  th { padding: 1.4mm 1.6mm; background: #EEF1F8; text-align: left; }
  th.number { text-align: right; }
  td { padding: 1.3mm 1.6mm; border-bottom: 0.2mm solid #C9D0E2; }
  tr { break-inside: avoid; }
  .number { text-align: right; }
  footer { margin-top: 8mm; color: #525C7D; font-size: 8.5pt; }
`;

/** Folha A4 pronta para imprimir, assinada com o ferro da fazenda. */
export function renderReportHtml(report: HerdReport): string {
  const { brand, farmName, isSample, issuedOn, summary, tables } = report;
  const sampleNote = isSample ? ' Rebanho de exemplo, com dados inventados.' : '';
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>${escapeHtml(`Relatório do rebanho, ${farmName}`)}</title>
<style>${STYLE}</style>
</head>
<body>
<header>
${renderBrand(brand)}
<div><h1>${escapeHtml(farmName)}</h1><p>Relatório do rebanho em ${fullDate(issuedOn)}.${sampleNote}</p></div>
</header>
<div class="summary">${summary.map(({ label, value }) => `<div><b>${value}</b>${label}</div>`).join('')}</div>
${tables.map(renderTable).join('\n')}
<footer>Feito no Chocalho, o caderno do rebanho. Os prazos são previsões: quem confirma é o veterinário.</footer>
</body>
</html>`;
}

function renderBrand(brand: FarmBrand): string {
  if (brand.length === 0) return '';
  const paths = brand.map((stroke) => `<path d="${pathOf(stroke)}"/>`).join('');
  return `<svg width="64" height="64" viewBox="0 0 ${BRAND_FRAME} ${BRAND_FRAME}" fill="none" stroke="#121B3A" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
}

function renderTable({ columns, emptyText, rows, title }: ReportTable): string {
  if (rows.length === 0) return `<h2>${escapeHtml(title)}</h2><p>${escapeHtml(emptyText)}</p>`;
  const head = columns.map((column, index) => renderHeading(column, index, rows)).join('');
  const body = rows.map((row) => `<tr>${row.map(renderCell).join('')}</tr>`).join('');
  return `<h2>${escapeHtml(title)}</h2><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

/** Título de coluna de número fica do lado dos números. */
function renderHeading(column: string, index: number, rows: ReportTable['rows']): string {
  const isNumeric = rows.some((row) => typeof row[index] === 'number');
  return `<th${isNumeric ? ' class="number"' : ''}>${escapeHtml(column)}</th>`;
}

function renderCell(cell: ReportCell): string {
  if (typeof cell === 'string') return `<td>${escapeHtml(cell)}</td>`;
  return `<td class="number">${formatNumber(cell, Number.isInteger(cell) ? 0 : 1)}</td>`;
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
