// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useSyncExternalStore } from 'react';
import { AppState } from 'react-native';

import { civilDateOf } from '@/domain/civil-date';
import type { CivilDate } from '@/domain/civil-date';
import type { DayPeriod } from '@/domain/herd/herd-event';
import type { MilkingsPerDay, Turn } from '@/domain/milk/milking';

const ONE_MINUTE = 60_000;
const NOON = 12;
const EVENING = 18;

/** O dia de hoje, que vira sozinho à meia-noite e quando o aplicativo volta para a tela. */
export function useToday(): CivilDate {
  return useSyncExternalStore(subscribeToClock, readToday, readToday);
}

export function readToday(): CivilDate {
  return civilDateOf(new Date());
}

export function currentPeriod(): DayPeriod {
  return new Date().getHours() < NOON ? 'morning' : 'afternoon';
}

/** A ordenha que faz sentido agora, pela hora e por quantas o produtor tira. */
export function currentTurn(milkingsPerDay: MilkingsPerDay): Turn {
  const hour = new Date().getHours();
  if (milkingsPerDay === 1 || hour < NOON) return 'morning';
  return milkingsPerDay === 3 && hour >= EVENING ? 'night' : 'afternoon';
}

function subscribeToClock(onChange: () => void): () => void {
  const timer = setInterval(onChange, ONE_MINUTE);
  const appState = AppState.addEventListener('change', onChange);
  return () => {
    clearInterval(timer);
    appState.remove();
  };
}
