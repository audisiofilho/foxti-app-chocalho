// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import type { HerdMember } from '@/domain/herd/herd-overview';
import { useHerdBook } from '@/herd-book/herd-book';
import { cycleSummary } from '@/texts/cycle-texts';
import { animalLabel } from '@/texts/herd-words';
import { EarTag } from '@/ui/components/ear-tag';
import { Text } from '@/ui/components/text';
import { AnimalPortrait } from '@/ui/portrait/animal-portrait';
import { space } from '@/ui/theme/scale';
import { themedStyles } from '@/ui/theme/theme';

interface AnimalRowProps {
  member: HerdMember;
  onPress: () => void;
  /** No lugar do brinco, para marcar várias de uma vez. */
  trailing?: ReactNode;
  isChosen?: boolean;
}

/** Couro, nome, situação e brinco: dá para achar a vaca sem ler tudo. */
export function AnimalRow({ member, onPress, trailing, isChosen }: AnimalRowProps) {
  const styles = useStyles();
  const { today } = useHerdBook();
  const { animal } = member.history;
  return (
    <Pressable
      role={isChosen === undefined ? 'link' : 'checkbox'}
      {...(isChosen !== undefined && { 'aria-checked': isChosen })}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <AnimalPortrait animal={animal} />
      <View style={styles.texts}>
        <Text variant="item">{animalLabel(animal)}</Text>
        <Text variant="caption" tone="soft">
          {cycleSummary(animal, member.cycle, today)}
        </Text>
      </View>
      {trailing ?? <EarTag tag={animal.tag} />}
    </Pressable>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.m,
    minHeight: 76,
    paddingVertical: space.m,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  texts: { flex: 1 },
  pressed: { opacity: 0.6 },
}));
