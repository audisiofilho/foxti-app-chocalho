// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useEffect, useEffectEvent } from 'react';
import { BackHandler } from 'react-native';

/** Em tela com passos, o botão de voltar do Android volta um passo em vez de sair da tela. */
export function useBackButton(onBack: (() => void) | undefined): void {
  const hasSteps = onBack !== undefined;
  const goBack = useEffectEvent(() => onBack?.());
  useEffect(() => {
    if (!hasSteps) return undefined;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      goBack();
      return true;
    });
    return () => {
      subscription.remove();
    };
  }, [hasSteps]);
}
