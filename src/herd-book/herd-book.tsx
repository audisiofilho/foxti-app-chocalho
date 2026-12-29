// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { createContext, useContext, useMemo, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';

import { openNotebookStore } from '@/data/open-notebook-store';
import { addDays } from '@/domain/civil-date';
import type { CivilDate } from '@/domain/civil-date';
import type { HerdNotebook } from '@/domain/herd/herd-notebook';
import { overviewOf } from '@/domain/herd/herd-overview';
import type { HerdMember, HerdOverview } from '@/domain/herd/herd-overview';
import { readToday, useToday } from '@/platform/clock';

import { createNotebookKeeper } from './notebook-keeper';
import type { KeeperState } from './notebook-keeper';

/** Uma lactação inteira e mais o descanso: é o que as telas mostram. */
const DAYS_OF_MILK_IN_MEMORY = 400;

export const notebookKeeper = createNotebookKeeper(
  openNotebookStore,
  addDays(readToday(), -DAYS_OF_MILK_IN_MEMORY),
);

export interface HerdBook {
  notebook: HerdNotebook;
  herd: HerdOverview;
  today: CivilDate;
}

const HerdBookContext = createContext<HerdBook | null>(null);

export function useKeeperState(): KeeperState {
  return useSyncExternalStore(
    notebookKeeper.subscribe,
    () => notebookKeeper.state,
    () => notebookKeeper.state,
  );
}

export function HerdBookProvider({
  notebook,
  children,
}: {
  notebook: HerdNotebook;
  children: ReactNode;
}) {
  const today = useToday();
  const book = useMemo(
    () => ({ notebook, today, herd: overviewOf(notebook, today) }),
    [notebook, today],
  );
  return <HerdBookContext value={book}>{children}</HerdBookContext>;
}

/** O caderno aberto, o rebanho já lido e o dia de hoje. */
export function useHerdBook(): HerdBook {
  const book = useContext(HerdBookContext);
  if (book === null) throw new Error('Esta tela precisa de um caderno aberto.');
  return book;
}

export function useMember(animalId: string | undefined): HerdMember | null {
  const { herd } = useHerdBook();
  return (animalId !== undefined && herd.members.get(animalId)) || null;
}
