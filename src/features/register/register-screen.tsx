// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { readCycle } from '@/domain/cycle/cycle';
import { HERD_EVENT_TYPES } from '@/domain/herd/herd-event';
import type { HerdEventType } from '@/domain/herd/herd-event';
import type { NotebookChange } from '@/domain/herd/notebook-change';
import { canHappenTo } from '@/domain/registration/eligibility';
import { EVENT_SLUGS } from '@/features/routes';
import { notebookKeeper, useHerdBook } from '@/herd-book/herd-book';
import { EVENT_VERBS, animalLabel } from '@/texts/herd-words';
import { countOf } from '@/texts/quantities';
import { Screen, useGoBack } from '@/ui/components/screen';
import { useNotice } from '@/ui/overlay/notice';
import { space } from '@/ui/theme/scale';

import { AnimalPicker } from './animal-picker';
import { CorrectionScreen } from './correction-screen';
import { DetailsStep } from './details-step';
import { EventPicker } from './event-picker';
import { WhoRow } from './who-row';

interface RegisterParams extends Record<string, string | undefined> {
  acontecimento?: string;
  animal?: string;
  corrigir?: string;
}

export function RegisterScreen() {
  const { corrigir, ...start } = useLocalSearchParams<RegisterParams>();
  if (corrigir !== undefined) return <CorrectionScreen eventId={corrigir} />;
  return <NewRegistration {...start} />;
}

/** O que aconteceu, com quem e quando. O que já veio respondido no endereço não se pergunta. */
function NewRegistration({ acontecimento, animal }: RegisterParams) {
  const close = useGoBack();
  const showNotice = useNotice();
  const { herd, notebook, today } = useHerdBook();
  const knownType = HERD_EVENT_TYPES.find((type) => EVENT_SLUGS[type] === acontecimento) ?? null;
  const knownIds = animal !== undefined && herd.members.has(animal) ? [animal] : [];
  const [type, setType] = useState<HerdEventType | null>(knownType);
  const [animalIds, setAnimalIds] = useState<readonly string[]>(knownIds);
  const members = animalIds.flatMap((id) => herd.members.get(id) ?? []);

  const goBack = () => {
    if (animalIds.length > 0 && knownIds.length === 0) setAnimalIds([]);
    else if (type !== null && knownType === null) setType(null);
    else close();
  };

  if (type === null) {
    const [known] = members;
    return (
      <Screen title="O que aconteceu?" onBack={goBack}>
        <View style={styles.known}>
          <WhoRow members={members} />
        </View>
        <EventPicker
          canAddAnimal={known === undefined}
          isPossible={(candidate) =>
            known === undefined ||
            canHappenTo(
              candidate,
              known.history,
              readCycle(known.history, today, notebook.settings.rules),
            )
          }
          onChoose={setType}
        />
      </Screen>
    );
  }
  if (members.length === 0) {
    return (
      <Screen title={`${EVENT_VERBS[type]}: quem?`} onBack={goBack}>
        <AnimalPicker type={type} allowsMany={type === 'vaccination'} onChoose={setAnimalIds} />
      </Screen>
    );
  }
  const save = (change: NotebookChange) => {
    const undo = notebookKeeper.save(change);
    const [first] = members;
    const who =
      members.length > 1 || !first
        ? countOf(members.length, 'animal', 'animais')
        : animalLabel(first.history.animal);
    showNotice({
      text: `${EVENT_VERBS[type]}: ${who}.`,
      onUndo: () => {
        notebookKeeper.save(undo);
      },
    });
    close();
  };
  return (
    <Screen title={EVENT_VERBS[type]} onBack={goBack}>
      <DetailsStep type={type} members={members} original={null} onSave={save} />
    </Screen>
  );
}

const styles = StyleSheet.create({ known: { marginBottom: space.l } });
