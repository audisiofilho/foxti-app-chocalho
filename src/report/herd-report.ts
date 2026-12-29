// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { Task } from '@/domain/agenda/task';
import { groupTasks } from '@/domain/agenda/task-group';
import { addDays } from '@/domain/civil-date';
import type { CivilDate } from '@/domain/civil-date';
import { isMilking } from '@/domain/cycle/cycle';
import type { FarmBrand } from '@/domain/farm-brand/farm-brand';
import type { HerdEvent } from '@/domain/herd/herd-event';
import { matchesFilter } from '@/domain/herd/herd-filter';
import type { HerdNotebook } from '@/domain/herd/herd-notebook';
import { overviewOf } from '@/domain/herd/herd-overview';
import type { HerdMember, HerdOverview } from '@/domain/herd/herd-overview';
import { DECILITERS_PER_LITER } from '@/domain/milk/liters-entry';
import { releaseDate } from '@/domain/milk/milk-restriction';
import { rankCows } from '@/domain/numbers/daily-milk';
import { numericDate } from '@/texts/dates';
import { BREED_NAMES, STAGE_NAMES, animalLabel } from '@/texts/herd-words';
import { taskName } from '@/texts/task-texts';

export type ReportCell = string | number;

export interface ReportTable {
  title: string;
  columns: readonly string[];
  rows: readonly (readonly ReportCell[])[];
  /** O que dizer quando não há linha nenhuma. */
  emptyText: string;
}

export interface HerdReport {
  farmName: string;
  brand: FarmBrand;
  issuedOn: CivilDate;
  isSample: boolean;
  summary: readonly { label: string; value: number }[];
  tables: readonly ReportTable[];
}

const DAYS_AHEAD = 30;
const TREATMENT_DAYS = 90;
const VACCINE_DAYS = 365;
const DAYS_IN_AVERAGE = 7;

/** O que o veterinário ou o técnico pergunta quando chega na fazenda. */
export function buildHerdReport(notebook: HerdNotebook, today: CivilDate): HerdReport {
  const herd = overviewOf(notebook, today);
  const count = (filter: Parameters<typeof matchesFilter>[1]) =>
    herd.active.filter((member) => matchesFilter(member, filter)).length;
  return {
    farmName: notebook.settings.farmName,
    brand: notebook.settings.brand,
    issuedOn: today,
    isSample: notebook.settings.isSample,
    summary: [
      { label: 'Animais', value: count('all') },
      { label: 'Em leite', value: count('milking') },
      { label: 'Secas', value: count('dry') },
      { label: 'Prenhes', value: count('pregnant') },
      { label: 'Vazias', value: count('open') },
      { label: 'Novilhas', value: count('heifers') },
      { label: 'Bezerras', value: count('calves') },
    ],
    tables: [
      cowsTable(herd, notebook, today),
      agendaTable(herd, today),
      treatmentsTable(herd, notebook.events, today),
      vaccinesTable(herd, notebook.events, today),
    ],
  };
}

function cowsTable(
  { active }: HerdOverview,
  { milkings }: HerdNotebook,
  today: CivilDate,
): ReportTable {
  const weekAgo = addDays(today, -DAYS_IN_AVERAGE);
  const averages = new Map(
    rankCows(milkings.filter(({ date }) => date >= weekAgo && date < today)).map(
      ({ animalId, decilitersPerDay }) => [animalId, decilitersPerDay / DECILITERS_PER_LITER],
    ),
  );
  const cows = active
    .filter(({ cycle }) => !['calf', 'male'].includes(cycle.stage))
    .sort(({ history: first }, { history: second }) =>
      first.animal.tag.localeCompare(second.animal.tag, 'pt-BR', { numeric: true }),
    );
  return {
    title: 'Vacas e novilhas',
    columns: [
      'Brinco',
      'Nome',
      'Raça',
      'Situação',
      'Último parto',
      'Última cobertura',
      'Parto previsto',
      'Litros por dia',
    ],
    rows: cows.map((member) => {
      const { cycle, history } = member;
      const { animal } = history;
      const { reproduction } = cycle;
      return [
        animal.tag,
        animalLabel(animal),
        BREED_NAMES[animal.breed],
        situationOf(member),
        dateOrDash(cycle.calvings.at(-1)),
        dateOrDash(reproduction.kind === 'open' ? undefined : reproduction.bredOn),
        dateOrDash(reproduction.kind === 'open' ? undefined : reproduction.calvingOn),
        isMilking(cycle) ? (averages.get(animal.id) ?? '-') : '-',
      ];
    }),
    emptyText: 'Nenhuma vaca no caderno.',
  };
}

function situationOf({ cycle: { reproduction, stage } }: HerdMember): string {
  if (stage !== 'heifer' && stage !== 'dry') return STAGE_NAMES[stage];
  const breeding = { open: 'vazia', bred: 'coberta', pregnant: 'prenhe' }[reproduction.kind];
  return `${STAGE_NAMES[stage]}, ${breeding}`;
}

function agendaTable({ members, tasks }: HerdOverview, today: CivilDate): ReportTable {
  const horizon = addDays(today, DAYS_AHEAD);
  return {
    title: `Para fazer nos próximos ${DAYS_AHEAD} dias`,
    columns: ['Dia', 'Animal', 'O que fazer'],
    rows: groupTasks(tasks.filter(({ startsOn }) => startsOn <= horizon)).map(
      ({ first, tasks: grouped }) => [
        taskDay(first, today),
        grouped.length > 1 ? `${grouped.length} animais` : nameIn(members, first.animalId),
        taskName(first),
      ],
    ),
    emptyText: 'Nada marcado.',
  };
}

function taskDay({ dueOn, startsOn }: Task, today: CivilDate): string {
  if (dueOn < today) return `Atrasado, ${numericDate(dueOn)}`;
  return startsOn < today ? `Até ${numericDate(dueOn)}` : numericDate(startsOn);
}

function treatmentsTable(
  { members }: HerdOverview,
  events: readonly HerdEvent[],
  today: CivilDate,
): ReportTable {
  const since = addDays(today, -TREATMENT_DAYS);
  return {
    title: `Remédios dos últimos ${TREATMENT_DAYS} dias`,
    columns: ['Dia', 'Animal', 'Remédio', 'Carência em dias', 'Leite libera em'],
    rows: newestFirst(events).flatMap((event) =>
      event.type === 'treatment' && event.date >= since
        ? [
            [
              numericDate(event.date),
              nameIn(members, event.animalId),
              event.medicine || 'Não anotado',
              event.withdrawalDays,
              event.withdrawalDays > 0
                ? numericDate(releaseDate(event.date, event.withdrawalDays))
                : '-',
            ],
          ]
        : [],
    ),
    emptyText: 'Nenhum remédio anotado.',
  };
}

function vaccinesTable(
  { members }: HerdOverview,
  events: readonly HerdEvent[],
  today: CivilDate,
): ReportTable {
  const since = addDays(today, -VACCINE_DAYS);
  return {
    title: 'Vacinas do último ano',
    columns: ['Dia', 'Animal', 'Vacina', 'Próxima dose'],
    rows: newestFirst(events).flatMap((event) =>
      event.type === 'vaccination' && event.date >= since
        ? [
            [
              numericDate(event.date),
              nameIn(members, event.animalId),
              event.name,
              dateOrDash(event.nextDoseOn ?? undefined),
            ],
          ]
        : [],
    ),
    emptyText: 'Nenhuma vacina anotada.',
  };
}

function newestFirst(events: readonly HerdEvent[]): HerdEvent[] {
  return [...events].sort((first, second) => (first.date < second.date ? 1 : -1));
}

function nameIn(members: HerdOverview['members'], animalId: string): string {
  const animal = members.get(animalId)?.history.animal;
  if (!animal) return '-';
  return animal.tag === '' ? animalLabel(animal) : `${animalLabel(animal)} (${animal.tag})`;
}

function dateOrDash(date: CivilDate | undefined): string {
  return date === undefined ? '-' : numericDate(date);
}
