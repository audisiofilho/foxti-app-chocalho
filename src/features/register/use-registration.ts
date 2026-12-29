// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';

import { tasksBornFrom } from '@/domain/agenda/consequences';
import type { Task } from '@/domain/agenda/task';
import type { CivilDate } from '@/domain/civil-date';
import type { HerdEvent, HerdEventType } from '@/domain/herd/herd-event';
import type { HerdMember } from '@/domain/herd/herd-overview';
import type { NotebookChange } from '@/domain/herd/notebook-change';
import { redatedCalving } from '@/domain/registration/correction';
import { changeFromForm, emptyForm, formOf, missingAnswer } from '@/domain/registration/event-form';
import type { EventForm, MissingAnswer } from '@/domain/registration/event-form';
import { findRegistrationIssue } from '@/domain/registration/registration-issue';
import type { RegistrationIssue } from '@/domain/registration/registration-issue';
import { useHerdBook } from '@/herd-book/herd-book';
import { currentPeriod } from '@/platform/clock';
import { createId } from '@/platform/create-id';

export interface Registration {
  date: CivilDate;
  setDate(date: CivilDate): void;
  form: EventForm;
  answer(changes: Partial<EventForm>): void;
  change: NotebookChange;
  missing: MissingAnswer | null;
  /** O primeiro problema encontrado e o animal em que ele aparece. */
  issue: { member: HerdMember; found: RegistrationIssue } | null;
  newTasks: readonly Task[];
  needsGestationEstimate: boolean;
}

interface RegistrationInput {
  type: HerdEventType;
  members: readonly HerdMember[];
  /** Preenchido quando é correção. */
  original: HerdEvent | null;
}

/** Guarda as respostas e pergunta ao domínio se está tudo certo e o que isso vai gerar. */
export function useRegistration({ type, members, original }: RegistrationInput): Registration {
  const { herd, notebook, today } = useHerdBook();
  const [date, setDate] = useState<CivilDate>(original?.date ?? today);
  const [form, setForm] = useState<EventForm>(() =>
    original ? formOf(original, currentPeriod()) : emptyForm(currentPeriod()),
  );
  const [ids] = useState(() => members.map(() => original?.id ?? createId()));
  const needsGestationEstimate = members.some(({ cycle }) => cycle.reproduction.kind === 'open');
  const change =
    original?.type === 'calving'
      ? redatedCalving(original, date, notebook)
      : mergeChanges(
          members.map(({ history: { animal } }, index) =>
            changeFromForm(
              type,
              form,
              { id: ids[index] ?? createId(), animal, date, needsGestationEstimate },
              createId,
            ),
          ),
        );
  const missing = original?.type === 'calving' ? null : missingAnswer(type, form);
  return {
    date,
    setDate,
    form,
    answer(changes) {
      setForm({ ...form, ...changes });
    },
    change,
    missing,
    issue: findIssue(members, change, today, notebook.settings.rules),
    newTasks: missing === null ? tasksBornFrom(change, notebook, herd.tasks, today) : [],
    needsGestationEstimate,
  };
}

function findIssue(
  members: readonly HerdMember[],
  { events = [] }: NotebookChange,
  today: CivilDate,
  rules: Parameters<typeof findRegistrationIssue>[3],
): Registration['issue'] {
  for (const member of members) {
    const event = events.find(({ animalId }) => animalId === member.history.animal.id);
    const found = event && findRegistrationIssue(event, member.history, today, rules);
    if (found) return { member, found };
  }
  return null;
}

function mergeChanges(changes: readonly NotebookChange[]): NotebookChange {
  return {
    events: changes.flatMap(({ events = [] }) => events),
    animals: changes.flatMap(({ animals = [] }) => animals),
  };
}
