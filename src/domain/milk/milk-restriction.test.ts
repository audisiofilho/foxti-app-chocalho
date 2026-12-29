// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';

import { buildEvent, buildHistory, day } from '@/testing/herd-builders';

import type { HerdEvent } from '../herd/herd-event';
import { USUAL_HERD_RULES } from '../herd/herd-rules';
import { milkRestrictionOn } from './milk-restriction';

const restrictionOn = (events: HerdEvent[], date: string) =>
  milkRestrictionOn(buildHistory(events), day(date), USUAL_HERD_RULES);

describe('leite que não pode ir para o tanque', () => {
  const calving = buildEvent('calving', '2026-01-01');

  it('segura o leite durante toda a carência do remédio', () => {
    const treated = [calving, buildEvent('treatment', '2026-06-01', { withdrawalDays: 4 })];
    expect(restrictionOn(treated, '2026-05-31')).toBeNull();
    expect(restrictionOn(treated, '2026-06-01')).toEqual({
      reason: 'withdrawal',
      since: '2026-06-01',
      releasedOn: '2026-06-06',
    });
    expect(restrictionOn(treated, '2026-06-05')?.reason).toBe('withdrawal');
    expect(restrictionOn(treated, '2026-06-06')).toBeNull();
  });

  it('ignora remédio sem carência no leite', () => {
    const treated = [calving, buildEvent('treatment', '2026-06-01', { withdrawalDays: 0 })];
    expect(restrictionOn(treated, '2026-06-01')).toBeNull();
  });

  it('libera pela carência que termina por último quando há dois remédios', () => {
    const treated = [
      calving,
      buildEvent('treatment', '2026-06-01', { withdrawalDays: 10 }),
      buildEvent('treatment', '2026-06-03', { withdrawalDays: 2 }),
    ];
    expect(restrictionOn(treated, '2026-06-04')?.releasedOn).toBe('2026-06-12');
  });

  it('segura o colostro nos primeiros dias de parida', () => {
    expect(restrictionOn([calving], '2026-01-01')).toEqual({
      reason: 'colostrum',
      since: '2026-01-01',
      releasedOn: '2026-01-07',
    });
    expect(restrictionOn([calving], '2026-01-06')?.reason).toBe('colostrum');
    expect(restrictionOn([calving], '2026-01-07')).toBeNull();
  });

  it('mostra o remédio, e não o colostro, quando a carência vai mais longe', () => {
    const treated = [calving, buildEvent('treatment', '2026-01-02', { withdrawalDays: 7 })];
    expect(restrictionOn(treated, '2026-01-03')).toMatchObject({
      reason: 'withdrawal',
      releasedOn: '2026-01-10',
    });
  });

  it('segura o leite da prenhe no último mês de gestação, sem dia para liberar', () => {
    const pregnant = [
      calving,
      buildEvent('insemination', '2026-03-01'),
      buildEvent('pregnancyCheck', '2026-05-01'),
    ];
    expect(restrictionOn(pregnant, '2026-11-10')).toBeNull();
    expect(restrictionOn(pregnant, '2026-11-11')).toEqual({
      reason: 'lateGestation',
      since: '2026-11-11',
      releasedOn: null,
    });
  });
});
