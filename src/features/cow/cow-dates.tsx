// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { View } from 'react-native';

import type { Task } from '@/domain/agenda/task';
import { useHerdBook } from '@/herd-book/herd-book';
import { dateWithin, relativeDay } from '@/texts/dates';
import { capitalize } from '@/texts/sentences';
import { taskName } from '@/texts/task-texts';
import { Text } from '@/ui/components/text';
import { space } from '@/ui/theme/scale';
import { themedStyles } from '@/ui/theme/theme';

/** Tudo o que o chocalho ainda vai avisar sobre ela. */
export function CowDates({ tasks }: { tasks: readonly Task[] }) {
  const styles = useStyles();
  const { today } = useHerdBook();
  return (
    <View>
      {tasks.map((task) => {
        const isLate = task.dueOn < today;
        const isOpen = !isLate && task.startsOn < today;
        return (
          <View key={task.id} style={styles.row}>
            <Text variant="strong" style={styles.name}>
              {taskName(task)}
            </Text>
            <View style={styles.date}>
              <Text variant="strong" tone={isLate ? 'danger' : 'ink'}>
                {isOpen
                  ? 'Agora'
                  : capitalize(relativeDay(isLate ? task.dueOn : task.startsOn, today))}
              </Text>
              <Text variant="caption" tone="soft">
                {isOpen
                  ? `Até ${dateWithin(task.dueOn, today)}`
                  : dateWithin(isLate ? task.dueOn : task.startsOn, today)}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.m,
    paddingVertical: space.m,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  name: { flex: 1 },
  date: { alignItems: 'flex-end' },
}));
