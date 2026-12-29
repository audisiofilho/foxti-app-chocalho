// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useRouter } from 'expo-router';

import { quickResolution } from '@/domain/agenda/quick-resolution';
import { EVENT_THAT_RESOLVES } from '@/domain/agenda/task';
import type { TaskGroup } from '@/domain/agenda/task-group';
import type { CivilDate } from '@/domain/civil-date';
import type { NotebookChange } from '@/domain/herd/notebook-change';
import { routes } from '@/features/routes';
import { notebookKeeper, useHerdBook } from '@/herd-book/herd-book';
import { currentPeriod } from '@/platform/clock';
import { createId } from '@/platform/create-id';
import { resolvedText } from '@/texts/task-texts';
import { relativeDay } from '@/texts/dates';
import { animalLabel } from '@/texts/herd-words';
import { useNotice } from '@/ui/overlay/notice';

export interface TaskActions {
  /** Anota o que resolve o aviso ou, se falta perguntar algo, abre o registro já preenchido. */
  resolve(group: TaskGroup): void;
  postpone(group: TaskGroup, date: CivilDate): void;
  dismiss(group: TaskGroup): void;
}

export function useTaskActions(): TaskActions {
  const { herd, today } = useHerdBook();
  const router = useRouter();
  const showNotice = useNotice();

  const saveWithUndo = (change: NotebookChange, text: string) => {
    const undo = notebookKeeper.save(change);
    showNotice({
      text,
      onUndo: () => {
        notebookKeeper.save(undo);
      },
    });
  };

  const decide = ({ tasks }: TaskGroup, postponedTo: CivilDate | null, text: string) => {
    saveWithUndo({ decisions: tasks.map(({ id }) => ({ taskId: id, postponedTo })) }, text);
  };

  const nameOf = ({ first, tasks }: TaskGroup) => {
    const animal = herd.members.get(first.animalId)?.history.animal;
    return tasks.length > 1 || !animal ? `${tasks.length} animais` : animalLabel(animal);
  };

  return {
    resolve(group) {
      const { first, tasks } = group;
      const type = EVENT_THAT_RESOLVES[first.kind];
      if (type === null) {
        decide(group, null, `Certo. ${nameOf(group)} volta para o tanque.`);
        return;
      }
      const period = currentPeriod();
      const events = tasks.flatMap((task) => {
        const member = herd.members.get(task.animalId);
        const event =
          member && quickResolution(task, member.history, { today, period }, createId());
        return event ? [event] : [];
      });
      if (events.length === 0) {
        router.push(routes.registerEvent(type, first.animalId));
        return;
      }
      saveWithUndo({ events }, resolvedText(first.kind, nameOf(group), period));
    },
    postpone(group, date) {
      decide(group, date, `O chocalho avisa de novo ${relativeDay(date, today)}.`);
    },
    dismiss(group) {
      decide(group, null, `${nameOf(group)}: aviso dispensado.`);
    },
  };
}
