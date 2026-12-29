// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AnimalRow } from '@/features/herd/animal-row';
import { useHerdBook, useMember } from '@/herd-book/herd-book';
import { animalLabel } from '@/texts/herd-words';
import { Button } from '@/ui/components/button';
import { Text } from '@/ui/components/text';
import { Sheet } from '@/ui/overlay/sheet';
import { space } from '@/ui/theme/scale';

interface MotherFieldProps {
  value: string | null;
  ownId: string | null;
  onChange: (motherId: string | null) => void;
}

export function MotherField({ value, ownId, onChange }: MotherFieldProps) {
  const { herd } = useHerdBook();
  const [isOpen, setIsOpen] = useState(false);
  const mother = useMember(value ?? undefined);
  const candidates = herd.active.filter(
    ({ cycle, history }) => cycle.calvings.length > 0 && history.animal.id !== ownId,
  );
  if (candidates.length === 0 && !mother) return null;
  const choose = (motherId: string | null) => {
    onChange(motherId);
    setIsOpen(false);
  };
  return (
    <View style={styles.field}>
      <Text variant="strong">Quem é a mãe?</Text>
      <Button
        label={mother ? animalLabel(mother.history.animal) : 'Não sei. Escolher a mãe'}
        icon="cow"
        tone="outline"
        onPress={() => {
          setIsOpen(true);
        }}
      />
      {isOpen && (
        <Sheet
          title="Quem é a mãe?"
          onClose={() => {
            setIsOpen(false);
          }}
        >
          {mother && (
            <Button
              label="Tirar a mãe"
              tone="quiet"
              onPress={() => {
                choose(null);
              }}
            />
          )}
          {candidates.map((member) => (
            <AnimalRow
              key={member.history.animal.id}
              member={member}
              onPress={() => {
                choose(member.history.animal.id);
              }}
            />
          ))}
        </Sheet>
      )}
    </View>
  );
}

const styles = StyleSheet.create({ field: { gap: space.s } });
