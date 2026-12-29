// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { HerdEventType } from '@/domain/herd/herd-event';
import { matchesSearch } from '@/domain/herd/herd-filter';
import type { AnimalHistory } from '@/domain/herd/animal-history';
import { animalsFor } from '@/domain/registration/eligibility';
import { AnimalRow } from '@/features/herd/animal-row';
import { SearchField } from '@/features/herd/search-field';
import { useHerdBook } from '@/herd-book/herd-book';
import { animalLabel } from '@/texts/herd-words';
import { countOf } from '@/texts/quantities';
import { Button } from '@/ui/components/button';
import { EmptyState } from '@/ui/components/empty-state';
import { Text } from '@/ui/components/text';
import { Ferro } from '@/ui/ferro/ferro';
import { space } from '@/ui/theme/scale';

const FEW_ANIMALS = 8;

interface AnimalPickerProps {
  type: HerdEventType;
  /** Vacina se dá em muitas de uma vez. O resto, em uma. */
  allowsMany: boolean;
  onChoose: (animalIds: readonly string[]) => void;
}

export function AnimalPicker({ type, allowsMany, onChoose }: AnimalPickerProps) {
  const { herd, notebook, today } = useHerdBook();
  const [search, setSearch] = useState('');
  const [chosenIds, setChosenIds] = useState<readonly string[]>([]);
  const { likely, others } = animalsFor(
    type,
    herd.histories,
    herd.tasks,
    today,
    notebook.settings.rules,
  );
  const everyone = [...likely, ...others];
  if (everyone.length === 0) {
    return (
      <EmptyState
        ferro="cow"
        title="Ninguém para isso agora"
        text="Nenhum animal do rebanho está no ponto de ter esse acontecimento."
      />
    );
  }
  const areAllChosen = chosenIds.length === everyone.length;
  const toggle = (animalId: string) => {
    setChosenIds((current) =>
      current.includes(animalId) ? current.filter((id) => id !== animalId) : [...current, animalId],
    );
  };
  const renderGroup = (title: string, histories: readonly AnimalHistory[]) => {
    const found = histories
      .filter(({ animal }) => matchesSearch(animal, search))
      .sort((first, second) =>
        histories === likely
          ? 0
          : animalLabel(first.animal).localeCompare(animalLabel(second.animal), 'pt-BR'),
      );
    if (found.length === 0) return null;
    return (
      <View style={styles.group}>
        {likely.length > 0 && <Text variant="section">{title}</Text>}
        {found.map(({ animal }) => {
          const member = herd.members.get(animal.id);
          const isChosen = chosenIds.includes(animal.id);
          return (
            member && (
              <AnimalRow
                key={animal.id}
                member={member}
                onPress={() => {
                  if (allowsMany) toggle(animal.id);
                  else onChoose([animal.id]);
                }}
                {...(allowsMany && {
                  isChosen,
                  trailing: <CheckMark isChosen={isChosen} />,
                })}
              />
            )
          );
        })}
      </View>
    );
  };
  return (
    <View style={styles.picker}>
      {everyone.length > FEW_ANIMALS && <SearchField value={search} onChange={setSearch} />}
      {allowsMany && (
        <View style={styles.many}>
          <Button
            label={areAllChosen ? 'Desmarcar todos' : 'Marcar todos'}
            tone="outline"
            onPress={() => {
              setChosenIds(areAllChosen ? [] : everyone.map(({ animal }) => animal.id));
            }}
          />
          <Button
            label={
              chosenIds.length === 0
                ? 'Escolha os animais'
                : `Continuar com ${countOf(chosenIds.length, 'animal', 'animais')}`
            }
            isDisabled={chosenIds.length === 0}
            onPress={() => {
              onChoose(chosenIds);
            }}
          />
        </View>
      )}
      {renderGroup('Está na hora', likely)}
      {renderGroup('Os outros', others)}
    </View>
  );
}

function CheckMark({ isChosen }: { isChosen: boolean }) {
  return <View style={styles.check}>{isChosen && <Ferro name="check" size={30} />}</View>;
}

const styles = StyleSheet.create({
  picker: { gap: space.l },
  many: { gap: space.s },
  group: { gap: space.xs },
  check: { width: 46, alignItems: 'center' },
});
