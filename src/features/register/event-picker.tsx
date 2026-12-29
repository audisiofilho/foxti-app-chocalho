// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';

import type { HerdEventType } from '@/domain/herd/herd-event';
import { EVENT_FERROS } from '@/features/event-ferros';
import { routes } from '@/features/routes';
import { EVENT_VERBS } from '@/texts/herd-words';
import { Text } from '@/ui/components/text';
import { Ferro } from '@/ui/ferro/ferro';
import type { FerroName } from '@/ui/ferro/ferro-shapes';
import { radius, space } from '@/ui/theme/scale';
import { themedStyles } from '@/ui/theme/theme';

/** Na ordem em que mais se usa no curral. */
const EVENTS_BY_USE: readonly HerdEventType[] = [
  'heat',
  'insemination',
  'mating',
  'pregnancyCheck',
  'dryOff',
  'calving',
  'treatment',
  'vaccination',
  'weaning',
  'sale',
  'death',
];

interface EventPickerProps {
  /** Quando já se sabe com quem foi, só aparece o que pode acontecer com ela. */
  isPossible: (type: HerdEventType) => boolean;
  canAddAnimal: boolean;
  onChoose: (type: HerdEventType) => void;
}

export function EventPicker({ isPossible, canAddAnimal, onChoose }: EventPickerProps) {
  const styles = useStyles();
  const router = useRouter();
  return (
    <View style={styles.grid}>
      {EVENTS_BY_USE.filter(isPossible).map((type) => (
        <EventCell
          key={type}
          ferro={EVENT_FERROS[type]}
          label={EVENT_VERBS[type]}
          onPress={() => {
            onChoose(type);
          }}
        />
      ))}
      {canAddAnimal && (
        <EventCell
          ferro="plus"
          label="Chegou animal novo"
          onPress={() => {
            router.push(routes.newAnimal);
          }}
        />
      )}
    </View>
  );
}

function EventCell({
  ferro,
  label,
  onPress,
}: {
  ferro: FerroName;
  label: string;
  onPress: () => void;
}) {
  const styles = useStyles();
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.cell, pressed && styles.pressed]}
    >
      <Ferro name={ferro} size={46} />
      <Text variant="strong" style={styles.label} maxFontSizeMultiplier={1.15}>
        {label}
      </Text>
    </Pressable>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  cell: {
    flexGrow: 1,
    flexBasis: '30%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.s,
    minHeight: 122,
    padding: space.s,
    borderRadius: radius.large,
    backgroundColor: colors.surface,
  },
  label: { textAlign: 'center', lineHeight: 20 },
  pressed: { backgroundColor: colors.tag },
}));
