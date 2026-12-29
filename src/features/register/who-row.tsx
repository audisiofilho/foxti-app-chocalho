// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { StyleSheet, View } from 'react-native';

import type { HerdMember } from '@/domain/herd/herd-overview';
import { animalLabel } from '@/texts/herd-words';
import { countOf } from '@/texts/quantities';
import { EarTag } from '@/ui/components/ear-tag';
import { Text } from '@/ui/components/text';
import { AnimalPortrait } from '@/ui/portrait/animal-portrait';
import { space } from '@/ui/theme/scale';

/** Com quem é o registro, sempre à vista. */
export function WhoRow({ members }: { members: readonly HerdMember[] }) {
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

const styles = StyleSheet.create({
  who: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  name: { flex: 1 },
});
