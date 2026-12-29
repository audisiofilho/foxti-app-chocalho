// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Animal, Sex } from '@/domain/herd/animal';
import { BREEDS } from '@/domain/herd/breed';
import type { Breed } from '@/domain/herd/breed';
import type { StartingPoint } from '@/domain/registration/starting-point';
import { useHerdBook } from '@/herd-book/herd-book';
import { BREED_NAMES } from '@/texts/herd-words';
import { Button } from '@/ui/components/button';
import { OptionGroup } from '@/ui/components/option-group';
import { Text } from '@/ui/components/text';
import { TextField } from '@/ui/components/text-field';
import { space } from '@/ui/theme/scale';

import { BirthField } from './birth-field';
import { MotherField } from './mother-field';
import { PhotoField } from './photo-field';
import { SituationFields, emptySituation, startingPointOf } from './situation-fields';

export type AnimalAnswers = Omit<Animal, 'id'> & { startingPoint: StartingPoint | null };

interface AnimalFormProps {
  /** Nulo no cadastro novo, que também pergunta como ela está hoje. */
  animal: Animal | null;
  onSave: (answers: AnimalAnswers) => void;
}

export function AnimalForm({ animal, onSave }: AnimalFormProps) {
  const { herd, today } = useHerdBook();
  const [name, setName] = useState(animal?.name ?? '');
  const [tag, setTag] = useState(animal?.tag ?? '');
  const [breed, setBreed] = useState<Breed>(animal?.breed ?? 'girolando');
  const [sex, setSex] = useState<Sex>(animal?.sex ?? 'female');
  const [bornOn, setBornOn] = useState(animal?.bornOn ?? null);
  const [motherId, setMotherId] = useState(animal?.motherId ?? null);
  const [photo, setPhoto] = useState(animal?.photo ?? null);
  const [situation, setSituation] = useState(() => emptySituation(today));
  const [hasTried, setHasTried] = useState(false);

  const isUnnamed = name.trim() === '' && tag.trim() === '';
  const sameTag = herd.active.find(
    ({ history }) =>
      tag.trim() !== '' && history.animal.tag === tag.trim() && history.animal.id !== animal?.id,
  );
  const asksSituation = animal === null && sex === 'female';
  const save = () => {
    setHasTried(true);
    if (isUnnamed || sameTag) return;
    onSave({
      name: name.trim(),
      tag: tag.trim(),
      breed,
      sex,
      bornOn,
      motherId,
      photo,
      startingPoint: asksSituation ? startingPointOf(situation) : null,
    });
  };
  return (
    <View style={styles.form}>
      <TextField
        label="Nome"
        value={name}
        onChangeText={setName}
        autoCapitalize="words"
        maxLength={24}
        error={hasTried && isUnnamed ? 'Escreva o nome ou o número do brinco.' : null}
      />
      <TextField
        label="Brinco"
        value={tag}
        onChangeText={setTag}
        inputMode="numeric"
        maxLength={6}
        error={sameTag ? `O brinco ${tag.trim()} já é da ${sameTag.history.animal.name}.` : null}
      />
      <OptionGroup
        label="É fêmea ou macho?"
        value={sex}
        onChange={setSex}
        options={[
          { value: 'female', label: 'Fêmea' },
          { value: 'male', label: 'Macho' },
        ]}
      />
      {asksSituation && <SituationFields value={situation} onChange={setSituation} />}
      <OptionGroup
        label="Raça"
        value={breed}
        onChange={setBreed}
        options={BREEDS.map((value) => ({ value, label: BREED_NAMES[value] }))}
      />
      <BirthField value={bornOn} onChange={setBornOn} />
      <MotherField value={motherId} ownId={animal?.id ?? null} onChange={setMotherId} />
      <PhotoField value={photo} onChange={setPhoto} />
      <Button label={animal ? 'Guardar o cadastro' : 'Cadastrar'} size="corral" onPress={save} />
      {hasTried && isUnnamed && (
        <Text variant="strong" tone="danger" role="alert">
          Falta o nome ou o brinco, lá em cima.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({ form: { gap: space.xxl } });
