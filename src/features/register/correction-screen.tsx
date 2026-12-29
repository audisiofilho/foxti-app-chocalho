// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';

import type { NotebookChange } from '@/domain/herd/notebook-change';
import { calvesBornIn, removalOfEvent } from '@/domain/registration/correction';
import { notebookKeeper, useHerdBook } from '@/herd-book/herd-book';
import { EVENT_VERBS, animalLabel } from '@/texts/herd-words';
import { listOf } from '@/texts/quantities';
import { Button } from '@/ui/components/button';
import { EmptyState } from '@/ui/components/empty-state';
import { IconButton } from '@/ui/components/icon-button';
import { Screen, useGoBack } from '@/ui/components/screen';
import { Text } from '@/ui/components/text';
import { useNotice } from '@/ui/overlay/notice';
import { Sheet } from '@/ui/overlay/sheet';

import { DetailsStep } from './details-step';

/** Corrigir ou apagar refaz os avisos, porque eles saem sempre do que está anotado. */
export function CorrectionScreen({ eventId }: { eventId: string }) {
  const close = useGoBack();
  const showNotice = useNotice();
  const { herd, notebook } = useHerdBook();
  const [isRemoving, setIsRemoving] = useState(false);
  const event = notebook.events.find(({ id }) => id === eventId);
  const member = event && herd.members.get(event.animalId);
  if (!event || !member) {
    return (
      <Screen title="Corrigir">
        <EmptyState
          ferro="search"
          title="Essa anotação não existe mais"
          text="Ela pode ter sido apagada agora há pouco."
        />
      </Screen>
    );
  }
  const saveAndClose = (change: NotebookChange, text: string) => {
    const undo = notebookKeeper.save(change);
    showNotice({
      text,
      onUndo: () => {
        notebookKeeper.save(undo);
      },
    });
    close();
  };
  const calves = calvesBornIn(event, notebook).map(animalLabel);
  const verb = EVENT_VERBS[event.type];
  return (
    <Screen
      title={`Corrigir: ${verb}`}
      action={
        <IconButton
          icon="trash"
          label="Apagar esta anotação"
          onPress={() => {
            setIsRemoving(true);
          }}
        />
      }
    >
      <DetailsStep
        type={event.type}
        members={[member]}
        original={event}
        onSave={(change) => {
          saveAndClose(change, 'Anotação corrigida. Os avisos foram refeitos.');
        }}
      />
      {isRemoving && (
        <Sheet
          title="Apagar esta anotação?"
          onClose={() => {
            setIsRemoving(false);
          }}
        >
          <Text>
            {calves.length > 0
              ? `${listOf(calves)} também sai do caderno, porque entrou por este parto.`
              : 'Os avisos que nasceram dela somem junto.'}
          </Text>
          <Button
            label="Apagar"
            tone="danger"
            size="corral"
            onPress={() => {
              saveAndClose(removalOfEvent(event, notebook), 'Anotação apagada.');
            }}
          />
        </Sheet>
      )}
    </Screen>
  );
}
