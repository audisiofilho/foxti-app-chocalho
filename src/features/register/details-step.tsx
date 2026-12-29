// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';
import { View } from 'react-native';

import type { Task } from '@/domain/agenda/task';
import type { HerdEvent, HerdEventType } from '@/domain/herd/herd-event';
import type { HerdMember } from '@/domain/herd/herd-overview';
import type { NotebookChange } from '@/domain/herd/notebook-change';
import { useHerdBook } from '@/herd-book/herd-book';
import { dateWithin, relativeDay } from '@/texts/dates';
import { animalLabel } from '@/texts/herd-words';
import { issueText, missingAnswerText } from '@/texts/issue-texts';
import { countOf } from '@/texts/quantities';
import { taskName } from '@/texts/task-texts';
import { AnimalPortrait } from '@/ui/portrait/animal-portrait';
import { Button } from '@/ui/components/button';
import { DateField } from '@/ui/components/date-field';
import { EarTag } from '@/ui/components/ear-tag';
import { Text } from '@/ui/components/text';
import { Ferro } from '@/ui/ferro/ferro';
import { radius, space } from '@/ui/theme/scale';
import { themedStyles, useTheme } from '@/ui/theme/theme';

import { EventFields } from './event-fields';
import { useRegistration } from './use-registration';

const TASKS_SHOWN = 4;

interface DetailsStepProps {
  type: HerdEventType;
  members: readonly HerdMember[];
  original: HerdEvent | null;
  onSave: (change: NotebookChange) => void;
}

/** Quando foi, o que falta saber e o que o chocalho vai avisar por causa disso. */
export function DetailsStep({ type, members, original, onSave }: DetailsStepProps) {
  const styles = useStyles();
  const { today } = useHerdBook();
  const registration = useRegistration({ type, members, original });
  const [hasTried, setHasTried] = useState(false);
  const { change, date, form, issue, missing, newTasks } = registration;
  const isImpossible = issue?.found.severity === 'impossible';
  const save = () => {
    setHasTried(true);
    if (missing === null && !isImpossible) onSave(change);
  };
  return (
    <View style={styles.step}>
      <WhoRow members={members} />
      <DateField label="Quando?" value={date} onChange={registration.setDate} today={today} />
      <EventFields
        type={type}
        form={form}
        onChange={registration.answer}
        needsGestationEstimate={registration.needsGestationEstimate}
        isCorrection={original !== null}
      />
      {issue && (
        <Warning text={issueText(issue.found.code, animalLabel(issue.member.history.animal))} />
      )}
      {newTasks.length > 0 && !isImpossible && <NewTasks tasks={newTasks} />}
      {hasTried && missing && (
        <Text variant="strong" tone="danger" role="alert">
          {missingAnswerText(missing)}
        </Text>
      )}
      <Button
        label={buttonLabel(original !== null, issue?.found.severity === 'unusual')}
        size="corral"
        isDisabled={isImpossible}
        onPress={save}
      />
    </View>
  );
}

function buttonLabel(isCorrection: boolean, isUnusual: boolean): string {
  if (isCorrection) return 'Guardar a correção';
  return isUnusual ? 'Está certo, registrar' : 'Registrar';
}

function WhoRow({ members }: { members: readonly HerdMember[] }) {
  const styles = useStyles();
  const [first] = members;
  if (!first) return null;
  const { animal } = first.history;
  if (members.length > 1) {
    return <Text variant="item">{countOf(members.length, 'animal', 'animais')}</Text>;
  }
  return (
    <View style={styles.who}>
      <AnimalPortrait animal={animal} />
      <Text variant="title" style={styles.name}>
        {animalLabel(animal)}
      </Text>
      <EarTag tag={animal.tag} />
    </View>
  );
}

function Warning({ text }: { text: string }) {
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <View role="alert" style={styles.warning}>
      <Ferro name="search" size={26} color={colors.dangerText} />
      <Text variant="strong" tone="danger" style={styles.name}>
        {text}
      </Text>
    </View>
  );
}

function NewTasks({ tasks }: { tasks: readonly Task[] }) {
  const styles = useStyles();
  const { today } = useHerdBook();
  const kinds = tasks.filter(
    (task, index) => tasks.findIndex(({ kind }) => kind === task.kind) === index,
  );
  return (
    <View style={styles.tasks}>
      <View style={styles.tasksTitle}>
        <Ferro name="bell" size={26} />
        <Text variant="strong">O chocalho vai avisar</Text>
      </View>
      {kinds.slice(0, TASKS_SHOWN).map((task) => (
        <View key={task.id} style={styles.task}>
          <Text style={styles.name}>{taskName(task)}</Text>
          <Text variant="strong">
            {task.startsOn <= today ? relativeDay(today, today) : dateWithin(task.startsOn, today)}
          </Text>
        </View>
      ))}
    </View>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  step: { gap: space.xxl },
  who: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  name: { flex: 1 },
  warning: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.m,
    padding: space.l,
    borderRadius: radius.large,
    borderWidth: 2,
    borderColor: colors.dangerText,
  },
  tasks: {
    gap: space.s,
    padding: space.l,
    borderRadius: radius.large,
    backgroundColor: colors.surface,
  },
  tasksTitle: { flexDirection: 'row', alignItems: 'center', gap: space.s },
  task: { flexDirection: 'row', justifyContent: 'space-between', gap: space.m },
}));
