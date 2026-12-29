// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { Pressable, View } from 'react-native';

import { yieldOf } from '@/domain/milk/milking';
import type { Milking } from '@/domain/milk/milking';
import type { TurnStatus } from '@/domain/milk/turn-status';
import { useHerdBook } from '@/herd-book/herd-book';
import { animalLabel } from '@/texts/herd-words';
import { litersNumber } from '@/texts/quantities';
import { AnimalPortrait } from '@/ui/portrait/animal-portrait';
import { Text } from '@/ui/components/text';
import { Sheet } from '@/ui/overlay/sheet';
import { space, touchSize } from '@/ui/theme/scale';
import { themedStyles } from '@/ui/theme/theme';

interface QueueProps {
  status: TurnStatus;
  onChoose: (animalId: string) => void;
}

export function QueueSheet({ onClose, ...queue }: QueueProps & { onClose: () => void }) {
  return (
    <Sheet title="Fila da ordenha" onClose={onClose}>
      <QueueList {...queue} />
    </Sheet>
  );
}

/** Todas as vacas da ordenha, com o que cada uma deu. Tocar em uma volta para corrigir. */
export function QueueList({ status, onChoose }: QueueProps) {
  const { herd } = useHerdBook();
  const styles = useStyles();
  return (
    <View>
      {status.queue.map(({ animalId, restriction }) => {
        const animal = herd.members.get(animalId)?.history.animal;
        if (!animal) return null;
        return (
          <Pressable
            key={animalId}
            role="button"
            onPress={() => {
              onChoose(animalId);
            }}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <AnimalPortrait animal={animal} size={40} />
            <View style={styles.name}>
              <Text variant="strong">{animalLabel(animal)}</Text>
              {restriction && (
                <Text variant="caption" tone="danger">
                  Não misture no tanque
                </Text>
              )}
            </View>
            <YieldText milking={status.milking} animalId={animalId} />
          </Pressable>
        );
      })}
    </View>
  );
}

function YieldText({ milking, animalId }: { milking: Milking; animalId: string }) {
  const milkYield = yieldOf(milking, animalId);
  if (milkYield === null) {
    return <Text tone="soft">{milking.skippedIds.includes(animalId) ? 'Pulada' : 'Falta'}</Text>;
  }
  return (
    <Text variant="item" tone={milkYield.destination === 'discard' ? 'danger' : 'ink'}>
      {litersNumber(milkYield.deciliters)}
    </Text>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.m,
    minHeight: touchSize.corral,
    paddingVertical: space.s,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  name: { flex: 1 },
  pressed: { opacity: 0.6 },
}));
