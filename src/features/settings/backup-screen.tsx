// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { BackupError, backupFileName, readBackup, writeBackup } from '@/domain/backup/backup';
import type { BackupProblem } from '@/domain/backup/backup';
import type { HerdNotebook } from '@/domain/herd/herd-notebook';
import { notebookKeeper, useHerdBook } from '@/herd-book/herd-book';
import { openTextFile } from '@/platform/open-text-file';
import { shareFile } from '@/platform/share-file';
import { countOf } from '@/texts/quantities';
import { Button } from '@/ui/components/button';
import { Screen } from '@/ui/components/screen';
import { Text } from '@/ui/components/text';
import { useNotice } from '@/ui/overlay/notice';
import { Sheet } from '@/ui/overlay/sheet';
import { space } from '@/ui/theme/scale';

const PROBLEM_TEXTS: Readonly<Record<BackupProblem, string>> = {
  notBackup: 'Esse arquivo não é uma cópia do Chocalho. Procure o que começa com "chocalho-".',
  newerVersion: 'Essa cópia é de um Chocalho mais novo. Atualize o aplicativo e tente de novo.',
  damaged: 'Essa cópia está estragada e não dá para usar. Tente uma cópia mais antiga.',
};

export function BackupScreen() {
  const router = useRouter();
  const showNotice = useNotice();
  const { notebook, today } = useHerdBook();
  const [problem, setProblem] = useState<string | null>(null);
  const [found, setFound] = useState<HerdNotebook | null>(null);

  const save = async () => {
    setProblem(null);
    try {
      const everything = await notebookKeeper.readEverything();
      await shareFile({
        name: backupFileName(notebook.settings.farmName, today),
        mimeType: 'application/json',
        content: writeBackup(everything ?? notebook, today),
      });
    } catch {
      setProblem('A cópia não saiu. Confira se há espaço no aparelho e tente de novo.');
    }
  };
  const open = async () => {
    setProblem(null);
    try {
      const content = await openTextFile();
      if (content !== null) setFound(readBackup(content));
    } catch (error) {
      setProblem(
        error instanceof BackupError ? PROBLEM_TEXTS[error.problem] : 'O arquivo não abriu.',
      );
    }
  };
  return (
    <Screen title="Cópia de segurança">
      <View style={styles.fields}>
        <Text>
          O caderno mora só neste aparelho. Se o celular quebrar ou sumir, é a cópia que traz tudo
          de volta. Mande para o seu WhatsApp ou e-mail uma vez por mês.
        </Text>
        <Button label="Guardar uma cópia" icon="share" size="corral" onPress={() => void save()} />
        <Button
          label="Trazer uma cópia de volta"
          icon="download"
          tone="outline"
          size="corral"
          onPress={() => void open()}
        />
        {problem && (
          <Text variant="strong" tone="danger" role="alert">
            {problem}
          </Text>
        )}
      </View>
      {found && (
        <Sheet
          title="Trocar o caderno por esta cópia?"
          onClose={() => {
            setFound(null);
          }}
        >
          <Text variant="strong">{found.settings.farmName}</Text>
          <Text>
            {countOf(found.animals.length, 'animal', 'animais')},{' '}
            {countOf(found.events.length, 'acontecimento', 'acontecimentos')} e{' '}
            {countOf(found.milkings.length, 'ordenha', 'ordenhas')}. O que está no aparelho agora
            sai e dá lugar a esta cópia.
          </Text>
          <Button
            label="Trocar pela cópia"
            size="corral"
            onPress={() => {
              notebookKeeper.replace(found);
              showNotice({ text: `Caderno da ${found.settings.farmName} de volta.` });
              router.dismissTo('/');
            }}
          />
        </Sheet>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({ fields: { gap: space.l } });
