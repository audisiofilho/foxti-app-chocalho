// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useRouter } from 'expo-router';

import { routes } from '@/features/routes';
import { Button } from '@/ui/components/button';
import { EmptyState } from '@/ui/components/empty-state';
import { Screen } from '@/ui/components/screen';

export function EmptyQueue({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  return (
    <Screen title="Ordenha" onBack={onClose}>
      <EmptyState
        ferro="milk"
        title="Nenhuma vaca dando leite"
        text="Cadastre uma vaca em leite ou registre um parto. Ela entra na fila sozinha."
      >
        <Button
          label="Cadastrar uma vaca"
          size="corral"
          onPress={() => {
            router.push(routes.newAnimal);
          }}
        />
        <Button
          label="Registrar um parto"
          tone="outline"
          size="corral"
          onPress={() => {
            router.push(routes.registerEvent('calving'));
          }}
        />
      </EmptyState>
    </Screen>
  );
}
