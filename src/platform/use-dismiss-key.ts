// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useEffect, useEffectEvent } from 'react';
import { BackHandler } from 'react-native';

/** O botão de voltar do Android fecha a folha aberta em vez de sair da tela. */
export function useDismissKey(onDismiss: () => void): void {
  const dismiss = useEffectEvent(onDismiss);
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      dismiss();
      return true;
    });
    return () => {
      subscription.remove();
    };
  }, []);
}
