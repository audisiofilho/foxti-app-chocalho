// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { Pressable, View } from 'react-native';

import type { Milking, MilkingStop } from '@/domain/milk/milking';
import { yieldOf } from '@/domain/milk/milking';
import { IconButton } from '@/ui/components/icon-button';
import { Text } from '@/ui/components/text';
import { Ferro } from '@/ui/ferro/ferro';
import { radius, space, touchSize } from '@/ui/theme/scale';
import { themedStyles, useTheme } from '@/ui/theme/theme';

interface MilkingHeaderProps {
  title: string;
  onClose: () => void;
  onChooseTurn: () => void;
  /** Cor do texto quando o alto da tela está vermelho. */
  color?: string;
  queuePosition?: { label: string; onPress: () => void };
}

export function MilkingHeader({
  title,
  onClose,
  onChooseTurn,
  color,
  queuePosition,
}: MilkingHeaderProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  const ink = color ?? colors.ink;
  return (
    <View style={styles.header}>
      <IconButton icon="close" label="Sair da ordenha" onPress={onClose} color={ink} />
      <Pressable
        role="button"
        aria-label={`${title}. Trocar de ordenha`}
        onPress={onChooseTurn}
        style={({ pressed }) => [styles.turn, pressed && styles.pressed]}
      >
        <Text variant="strong" style={{ color: ink }}>
          {title}
        </Text>
      </Pressable>
      {queuePosition && (
        <Pressable
          role="button"
          aria-label={`Vaca ${queuePosition.label}. Ver a fila`}
          onPress={queuePosition.onPress}
          style={({ pressed }) => [styles.queue, pressed && styles.pressed]}
        >
          <Text variant="strong" style={{ color: ink }}>
            {queuePosition.label}
          </Text>
          <Ferro name="list" size={22} color={ink} />
        </Pressable>
      )}
    </View>
  );
}

interface ProgressTrackProps {
  queue: readonly MilkingStop[];
  milking: Milking;
  currentId: string;
  isOnDanger: boolean;
}

/** Um traço por vaca: cheio para quem já deu leite, amarelo para a da vez. */
export function ProgressTrack({ queue, milking, currentId, isOnDanger }: ProgressTrackProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  const filled = isOnDanger ? colors.onDanger : colors.ink;
  const empty = isOnDanger ? 'rgba(255, 255, 255, 0.35)' : colors.line;
  return (
    <View style={styles.track} aria-hidden>
      {queue.map(({ animalId }) => {
        const isDone = yieldOf(milking, animalId) !== null;
        const color = isDone ? filled : empty;
        return (
          <View
            key={animalId}
            style={[
              styles.step,
              { backgroundColor: animalId === currentId ? colors.tag : color },
              animalId === currentId && styles.currentStep,
            ]}
          />
        );
      })}
    </View>
  );
}

const useStyles = themedStyles(() => ({
  header: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  turn: { flex: 1, minHeight: touchSize.minimum, justifyContent: 'center' },
  queue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s,
    minHeight: touchSize.minimum,
    paddingHorizontal: space.m,
    borderRadius: radius.medium,
  },
  track: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    height: 14,
    marginHorizontal: space.m,
  },
  step: { flex: 1, height: 6, borderRadius: 3 },
  currentStep: { height: 12, borderRadius: 4 },
  pressed: { opacity: 0.6 },
}));
