// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { daysBetween } from '@/domain/civil-date';
import type { CivilDate } from '@/domain/civil-date';
import type { CycleStatus } from '@/domain/cycle/cycle';
import type { Animal } from '@/domain/herd/animal';

import { ageText, dateWithin, fullDate } from './dates';
import { STAGE_NAMES } from './herd-words';
import { countOf } from './quantities';

/** Uma linha para a lista: "Prenhe, parto em 24 de julho". */
export function cycleSummary(animal: Animal, cycle: CycleStatus, today: CivilDate): string {
  const { calvings, leftHerdOn, reproduction, stage } = cycle;
  const lastCalving = calvings.at(-1);
  const expected =
    reproduction.kind === 'open' ? null : `parto em ${dateWithin(reproduction.calvingOn, today)}`;
  switch (stage) {
    case 'gone':
      return leftHerdOn ? `Saiu em ${dateWithin(leftHerdOn, today)}` : STAGE_NAMES.gone;
    case 'calf':
    case 'male':
      return withAge(STAGE_NAMES[stage], animal, today);
    case 'heifer':
      if (expected === null) return withAge(STAGE_NAMES.heifer, animal, today);
      return `Novilha ${reproduction.kind === 'pregnant' ? 'prenhe' : 'coberta'}, ${expected}`;
    case 'fresh':
    case 'open':
      return `${STAGE_NAMES[stage]}, pariu há ${lastCalving ? daysText(lastCalving, today) : ''}`;
    case 'bred':
      return reproduction.kind === 'bred'
        ? `Coberta há ${daysText(reproduction.bredOn, today)}`
        : STAGE_NAMES.bred;
    case 'pregnant':
      return `Prenhe, ${expected}`;
    case 'dry':
      return expected ? `Seca, ${expected}` : 'Seca e vazia';
  }
}

/** Duas frases para a ficha, com o que isso quer dizer. */
export function cycleExplanation(cycle: CycleStatus, today: CivilDate): string {
  const { calvings, reproduction, restsUntil, stage } = cycle;
  if (reproduction.kind === 'pregnant' || reproduction.kind === 'bred') {
    const calving = `Parto previsto para ${fullDate(reproduction.calvingOn)}.`;
    const since = daysText(reproduction.bredOn, today);
    if (reproduction.kind === 'bred') {
      return `Coberta há ${since}. Falta o toque para confirmar. Se pegou, o parto é em ${fullDate(reproduction.calvingOn)}.`;
    }
    const doubt = reproduction.doubtfulSince ? ' Mas deu cio depois: refaça o toque.' : '';
    return `Prenhe há ${since}. ${calving}${doubt}`;
  }
  const lastCalving = calvings.at(-1);
  switch (stage) {
    case 'fresh':
      return `Pariu há ${lastCalving ? daysText(lastCalving, today) : ''}. Descansa até ${restsUntil ? dateWithin(restsUntil, today) : ''} e depois já pode cobrir.`;
    case 'open':
      return `Pariu há ${lastCalving ? daysText(lastCalving, today) : ''} e ainda não está prenhe. Fique de olho no cio.`;
    case 'dry':
      return 'Não está dando leite e não está prenhe.';
    case 'heifer':
      return 'Ainda não pariu. O que decide a primeira cobertura é o peso.';
    case 'calf':
      return 'Ainda é bezerra. Com 12 meses, passa a novilha.';
    case 'male':
      return 'Macho. Não entra na ordenha nem nos avisos de cio.';
    default:
      return 'Não está mais no rebanho. A história continua guardada.';
  }
}

function withAge(stageName: string, { bornOn }: Animal, today: CivilDate): string {
  return bornOn === null ? stageName : `${stageName}, ${ageText(bornOn, today)}`;
}

function daysText(since: CivilDate, today: CivilDate): string {
  const days = daysBetween(since, today);
  return days === 0 ? 'menos de um dia' : countOf(days, 'dia', 'dias');
}
