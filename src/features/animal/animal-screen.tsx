// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import type { Animal } from '@/domain/herd/animal';
import { removalOfAnimal } from '@/domain/registration/correction';
import { eventsFromStartingPoint } from '@/domain/registration/starting-point';
import { routes } from '@/features/routes';
import { notebookKeeper, useHerdBook, useMember } from '@/herd-book/herd-book';
import { createId } from '@/platform/create-id';
import { animalLabel } from '@/texts/herd-words';
import { Button } from '@/ui/components/button';
import { IconButton } from '@/ui/components/icon-button';
import { Screen, useGoBack } from '@/ui/components/screen';
import { Text } from '@/ui/components/text';
import { useNotice } from '@/ui/overlay/notice';
import { Sheet } from '@/ui/overlay/sheet';

import { AnimalForm } from './animal-form';
import type { AnimalAnswers } from './animal-form';

export function AnimalScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const member = useMember(id);
  return member ? <EditAnimal animal={member.history.animal} /> : <NewAnimal />;
}

function NewAnimal() {
  const router = useRouter();
  const showNotice = useNotice();
  const { notebook, today } = useHerdBook();
  const save = ({ startingPoint, ...details }: AnimalAnswers) => {
    const animal: Animal = { ...details, id: createId() };
    const events = startingPoint
      ? eventsFromStartingPoint(animal, startingPoint, today, notebook.settings.rules, createId)
      : [];
    const undo = notebookKeeper.save({ animals: [animal], events });
    showNotice({
      text: `${animalLabel(animal)} entrou no caderno.`,
      onUndo: () => {
        notebookKeeper.save(undo);
        router.replace(routes.herd);
      },
    });
    router.replace(routes.animal(animal.id));
  };
  return (
    <Screen title="Animal novo">
      <AnimalForm animal={null} onSave={save} />
    </Screen>
  );
}

function EditAnimal({ animal }: { animal: Animal }) {
  const router = useRouter();
  const close = useGoBack();
  const showNotice = useNotice();
  const { notebook } = useHerdBook();
  const [isRemoving, setIsRemoving] = useState(false);
  const save = ({ startingPoint: _unchanged, ...details }: AnimalAnswers) => {
    notebookKeeper.save({ animals: [{ ...details, id: animal.id }] });
    showNotice({ text: 'Cadastro guardado.' });
    close();
  };
  const remove = () => {
    const undo = notebookKeeper.save(removalOfAnimal(animal.id, notebook));
    showNotice({
      text: `${animalLabel(animal)} saiu do caderno.`,
      onUndo: () => {
        notebookKeeper.save(undo);
      },
    });
    router.dismissTo(routes.herd);
  };
  return (
    <Screen
      title={`Cadastro: ${animalLabel(animal)}`}
      action={
        <IconButton
          icon="trash"
          label="Apagar este animal"
          onPress={() => {
            setIsRemoving(true);
          }}
        />
      }
    >
      <AnimalForm animal={animal} onSave={save} />
      {isRemoving && (
        <Sheet
          title={`Apagar ${animalLabel(animal)}?`}
          onClose={() => {
            setIsRemoving(false);
          }}
        >
          <Text>
            Some a ficha, a história e o leite anotado dela. Se foi vendida ou morreu, registre isso
            em vez de apagar: a história fica guardada.
          </Text>
          <Button label="Apagar" tone="danger" size="corral" onPress={remove} />
        </Sheet>
      )}
    </Screen>
  );
}
