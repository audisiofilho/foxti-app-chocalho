// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useRouter } from 'expo-router';

import { notebookKeeper } from '@/herd-book/herd-book';
import { Button } from '@/ui/components/button';
import { Text } from '@/ui/components/text';
import { Sheet } from '@/ui/overlay/sheet';

import { useSettings } from './use-settings';

/** O caderno de verdade só se apaga depois de dizer que não tem volta. */
export function RestartSheet({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const { isSample } = useSettings().settings;
  return (
    <Sheet title={isSample ? 'Sair do exemplo?' : 'Apagar o caderno?'} onClose={onClose}>
      <Text>
        {isSample
          ? 'O rebanho inventado sai do aparelho. Você começa o seu do zero, ou abre o exemplo de novo.'
          : 'Somem todos os animais, as ordenhas e a história. Não tem como desfazer. Antes, guarde uma cópia de segurança.'}
      </Text>
      <Button
        label={isSample ? 'Sair do exemplo' : 'Apagar tudo'}
        tone={isSample ? 'action' : 'danger'}
        size="corral"
        onPress={() => {
          router.dismissTo('/');
          notebookKeeper.erase();
        }}
      />
      <Button label="Voltar" tone="outline" size="corral" onPress={onClose} />
    </Sheet>
  );
}
