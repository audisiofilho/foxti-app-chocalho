// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useRouter } from 'expo-router';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { groupTasks } from '@/domain/agenda/task-group';
import type { TaskGroup } from '@/domain/agenda/task-group';
import { addDays } from '@/domain/civil-date';
import { ReminderNote } from '@/features/reminders/reminder-note';
import { routes } from '@/features/routes';
import { useHerdBook } from '@/herd-book/herd-book';
import { Button } from '@/ui/components/button';
import { TabScroll } from '@/ui/components/screen';
import { Text } from '@/ui/components/text';
import type { TextTone } from '@/ui/components/text';
import { Sheet } from '@/ui/overlay/sheet';
import { space } from '@/ui/theme/scale';
import { themedStyles } from '@/ui/theme/theme';

import { MilkingCard } from './milking-card';
import { TaskRow, UpcomingTaskRow } from './task-row';
import { TodayHeader } from './today-header';
import { useTaskActions } from './use-task-actions';

export function TodayScreen() {
  const { herd } = useHerdBook();
  const actions = useTaskActions();
  const [postponing, setPostponing] = useState<TaskGroup | null>(null);
  const overdue = groupTasks(herd.agenda.overdue);
  const today = groupTasks(herd.agenda.today);
  const upcoming = groupTasks(herd.agenda.upcoming);
  const renderRow = (group: TaskGroup) => (
    <TaskRow
      key={group.id}
      group={group}
      onResolve={() => {
        actions.resolve(group);
      }}
      onPostpone={() => {
        setPostponing(group);
      }}
      onDismiss={() => {
        actions.dismiss(group);
      }}
    />
  );
  return (
    <TabScroll header={<TodayHeader count={overdue.length + today.length} />}>
      {herd.active.length === 0 ? (
        <EmptyHerd />
      ) : (
        <>
          <MilkingCard />
          <TaskSection title="Atrasado" tone="danger" groups={overdue} renderGroup={renderRow} />
          <TaskSection title="Para hoje" groups={today} renderGroup={renderRow} />
          <TaskSection
            title="Próximos 7 dias"
            groups={upcoming}
            renderGroup={(group) => <UpcomingTaskRow key={group.id} group={group} />}
          />
          <ReminderNote />
        </>
      )}
      {postponing && (
        <PostponeSheet
          onClose={() => {
            setPostponing(null);
          }}
          onPostpone={(days) => {
            actions.postpone(postponing, days);
            setPostponing(null);
          }}
          onDismiss={() => {
            actions.dismiss(postponing);
            setPostponing(null);
          }}
        />
      )}
    </TabScroll>
  );
}

interface TaskSectionProps {
  title: string;
  tone?: TextTone;
  groups: readonly TaskGroup[];
  renderGroup: (group: TaskGroup) => ReactNode;
}

function TaskSection({ title, tone = 'ink', groups, renderGroup }: TaskSectionProps) {
  const styles = useStyles();
  if (groups.length === 0) return null;
  return (
    <View style={styles.section}>
      <Text variant="section" tone={tone} headingLevel={2}>
        {title}
      </Text>
      {groups.map(renderGroup)}
    </View>
  );
}

function EmptyHerd() {
  const styles = useStyles();
  const router = useRouter();
  return (
    <View style={styles.empty}>
      <Text variant="title" headingLevel={2}>
        Seu rebanho começa aqui
      </Text>
      <Text>
        Cadastre a primeira vaca e diga como ela está hoje. O chocalho já calcula as próximas datas.
      </Text>
      <Button
        label="Cadastrar uma vaca"
        size="corral"
        onPress={() => {
          router.push(routes.newAnimal);
        }}
      />
    </View>
  );
}

const POSTPONE_OPTIONS = [
  { days: 1, label: 'Amanhã' },
  { days: 3, label: 'Daqui a 3 dias' },
  { days: 7, label: 'Daqui a 1 semana' },
] as const;

interface PostponeSheetProps {
  onClose: () => void;
  onPostpone: (date: ReturnType<typeof addDays>) => void;
  onDismiss: () => void;
}

function PostponeSheet({ onClose, onPostpone, onDismiss }: PostponeSheetProps) {
  const { today } = useHerdBook();
  return (
    <Sheet title="Avisar de novo quando?" onClose={onClose}>
      {POSTPONE_OPTIONS.map(({ days, label }) => (
        <Button
          key={days}
          label={label}
          tone="quiet"
          size="corral"
          onPress={() => {
            onPostpone(addDays(today, days));
          }}
        />
      ))}
      <Button label="Não avisar mais" tone="outline" size="corral" onPress={onDismiss} />
    </Sheet>
  );
}

const useStyles = themedStyles(() => ({
  section: { marginTop: space.xxl },
  empty: { gap: space.l, paddingTop: space.xxl },
}));
