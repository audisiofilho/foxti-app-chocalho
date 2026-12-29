// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';

import type { TaskGroup } from '@/domain/agenda/task-group';
import type { TaskKind } from '@/domain/agenda/task';
import { routes } from '@/features/routes';
import { useHerdBook } from '@/herd-book/herd-book';
import { animalLabel } from '@/texts/herd-words';
import { countOf } from '@/texts/quantities';
import { DISMISS_LABELS, RESOLVE_LABELS, taskDetail, taskName } from '@/texts/task-texts';
import { Button } from '@/ui/components/button';
import { Text } from '@/ui/components/text';
import { Ferro } from '@/ui/ferro/ferro';
import type { FerroName } from '@/ui/ferro/ferro-shapes';
import { space, touchSize } from '@/ui/theme/scale';
import { themedStyles, useTheme } from '@/ui/theme/theme';

const TASK_FERROS: Readonly<Record<TaskKind, FerroName>> = {
  calving: 'calving',
  breed: 'insemination',
  watchHeat: 'watchHeat',
  dryOff: 'dryOff',
  recheckPregnancy: 'pregnancyCheck',
  pregnancyCheck: 'pregnancyCheck',
  milkReleased: 'milk',
  brucellosisVaccine: 'vaccination',
  booster: 'vaccination',
  weaning: 'weaning',
  readyToBreed: 'heat',
};

interface TaskRowProps {
  group: TaskGroup;
  onResolve: () => void;
  onPostpone: () => void;
  onDismiss: () => void;
}

/** Um aviso para resolver: quem, o quê, até quando, e o botão com a palavra do curral. */
export function TaskRow({ group, onResolve, onPostpone, onDismiss }: TaskRowProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  const { today } = useHerdBook();
  const { first } = group;
  const isLate = first.dueOn < today;
  const dismissLabel = DISMISS_LABELS[first.kind];
  return (
    <View style={styles.row}>
      <Ferro
        name={TASK_FERROS[first.kind]}
        size={38}
        color={isLate ? colors.dangerText : colors.ferro}
      />
      <View style={styles.texts}>
        <TaskTexts group={group} />
        {first.kind !== 'milkReleased' && (
          <Pressable
            role="button"
            onPress={dismissLabel ? onDismiss : onPostpone}
            style={({ pressed }) => [styles.later, pressed && styles.pressed]}
          >
            <Ferro name={dismissLabel ? 'close' : 'later'} size={18} color={colors.inkSoft} />
            <Text variant="caption" tone="soft" style={styles.laterLabel}>
              {dismissLabel ?? 'Adiar'}
            </Text>
          </Pressable>
        )}
      </View>
      <Button label={RESOLVE_LABELS[first.kind]} onPress={onResolve} style={styles.resolve} />
    </View>
  );
}

/** Aviso dos próximos dias: só informa. */
export function UpcomingTaskRow({ group }: { group: TaskGroup }) {
  const styles = useStyles();
  return (
    <View style={[styles.row, styles.upcoming]}>
      <Ferro name={TASK_FERROS[group.first.kind]} size={30} />
      <View style={styles.texts}>
        <TaskTexts group={group} />
      </View>
    </View>
  );
}

function TaskTexts({ group: { first, tasks } }: { group: TaskGroup }) {
  const { herd, today } = useHerdBook();
  const router = useRouter();
  const styles = useStyles();
  const member = herd.members.get(first.animalId);
  if (!member) return null;
  const { animal } = member.history;
  const isLate = first.dueOn < today;
  const isWholeHerd = tasks.length > 1;
  return (
    <>
      {isWholeHerd ? (
        <Text variant="item">{countOf(tasks.length, 'animal', 'animais')}</Text>
      ) : (
        <Pressable
          role="link"
          onPress={() => {
            router.push(routes.animal(animal.id));
          }}
          style={styles.name}
        >
          <Text variant="item">{animalLabel(animal)}</Text>
        </Pressable>
      )}
      <Text>{taskName(first)}</Text>
      <Text variant="caption" tone={isLate ? 'danger' : 'soft'}>
        {taskDetail(first, member.cycle, today)}
      </Text>
    </>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.m,
    paddingVertical: space.l,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  upcoming: { paddingVertical: space.m },
  texts: { flex: 1 },
  name: { alignSelf: 'flex-start' },
  later: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    minHeight: touchSize.minimum,
    marginBottom: -space.m,
    paddingRight: space.l,
  },
  laterLabel: { textDecorationLine: 'underline' },
  resolve: { minWidth: 96, paddingHorizontal: space.m },
  pressed: { opacity: 0.6 },
}));
