// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import type { HerdEvent, HerdEventType } from '@/domain/herd/herd-event';
import { EVENT_FERROS } from '@/features/event-ferros';
import { routes } from '@/features/routes';
import { useHerdBook } from '@/herd-book/herd-book';
import { dateWithin } from '@/texts/dates';
import { eventDetail } from '@/texts/event-texts';
import { EVENT_VERBS, animalLabel } from '@/texts/herd-words';
import { Button } from '@/ui/components/button';
import { Text } from '@/ui/components/text';
import { Ferro } from '@/ui/ferro/ferro';
import { space } from '@/ui/theme/scale';
import { themedStyles } from '@/ui/theme/theme';

const RECENT_EVENTS = 6;

/** O que já aconteceu, do mais novo ao mais velho. Tocar em um abre para corrigir. */
export function CowTimeline({ events }: { events: readonly HerdEvent[] }) {
  const styles = useStyles();
  const [isComplete, setIsComplete] = useState(false);
  const newestFirst = [...events].reverse();
  const shown = isComplete ? newestFirst : newestFirst.slice(0, RECENT_EVENTS);
  return (
    <View>
      {shown.map((event) => (
        <TimelineRow key={event.id} event={event} />
      ))}
      {newestFirst.length > shown.length && (
        <Button
          label={`Ver tudo (${newestFirst.length})`}
          tone="outline"
          onPress={() => {
            setIsComplete(true);
          }}
          style={styles.more}
        />
      )}
    </View>
  );
}

function TimelineRow({ event }: { event: HerdEvent }) {
  const styles = useStyles();
  const router = useRouter();
  const { herd, today } = useHerdBook();
  const nameOf = (animalId: string) => {
    const calf = herd.members.get(animalId)?.history.animal;
    return calf ? animalLabel(calf) : 'sem cadastro';
  };
  const detail = eventDetail(event, today, nameOf);
  const type: HerdEventType = event.type;
  return (
    <Pressable
      role="link"
      onPress={() => {
        router.push(routes.editEvent(event.id));
      }}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Ferro name={EVENT_FERROS[type]} size={28} />
      <View style={styles.texts}>
        <Text variant="strong">{EVENT_VERBS[type]}</Text>
        {detail !== '' && (
          <Text variant="caption" tone="soft">
            {detail}
          </Text>
        )}
      </View>
      <Text variant="caption" tone="soft">
        {dateWithin(event.date, today)}
      </Text>
    </Pressable>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.m,
    minHeight: 60,
    paddingVertical: space.s,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  texts: { flex: 1 },
  more: { marginTop: space.l },
  pressed: { opacity: 0.6 },
}));
