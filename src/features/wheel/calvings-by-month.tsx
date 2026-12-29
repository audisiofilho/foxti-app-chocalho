// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';

import type { HerdWheel } from '@/domain/wheel/herd-wheel';
import { routes } from '@/features/routes';
import { useHerdBook } from '@/herd-book/herd-book';
import { dateWithin } from '@/texts/dates';
import { STAGE_NAMES, animalLabel } from '@/texts/herd-words';
import { Text } from '@/ui/components/text';
import { space, touchSize } from '@/ui/theme/scale';
import { themedStyles } from '@/ui/theme/theme';

/** A mesma roda em lista, para quem prefere ler ou ouve a tela. */
export function CalvingsByMonth({ wheel }: { wheel: HerdWheel }) {
  const styles = useStyles();
  const { today } = useHerdBook();
  return (
    <>
      {wheel.calvings.length > 0 && (
        <View style={styles.list}>
          <Text variant="section" headingLevel={2}>
            Partos previstos
          </Text>
          {wheel.calvings.map(({ animalId, isConfirmed, on }) => (
            <AnimalLine
              key={animalId}
              animalId={animalId}
              detail={`${dateWithin(on, today)}${isConfirmed ? '' : ', falta o toque'}`}
            />
          ))}
        </View>
      )}
      {wheel.withoutCalving.length > 0 && (
        <View style={styles.list}>
          <Text variant="section" headingLevel={2}>
            Sem parto marcado
          </Text>
          {wheel.withoutCalving.map(({ animalId, stage }) => (
            <AnimalLine key={animalId} animalId={animalId} detail={STAGE_NAMES[stage]} />
          ))}
        </View>
      )}
    </>
  );
}

function AnimalLine({ animalId, detail }: { animalId: string; detail: string }) {
  const styles = useStyles();
  const router = useRouter();
  const { herd } = useHerdBook();
  const animal = herd.members.get(animalId)?.history.animal;
  if (!animal) return null;
  return (
    <Pressable
      role="link"
      onPress={() => {
        router.push(routes.animal(animalId));
      }}
      style={({ pressed }) => [styles.line, pressed && styles.pressed]}
    >
      <Text variant="strong">{animalLabel(animal)}</Text>
      <Text tone="soft">{detail}</Text>
    </Pressable>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  list: { marginTop: space.l },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.m,
    minHeight: touchSize.minimum,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  pressed: { opacity: 0.6 },
}));
