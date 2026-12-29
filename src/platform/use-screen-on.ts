// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect } from 'react';

const TAG = 'ordenha';

/** A tela não apaga no meio da ordenha: ninguém desbloqueia celular com a mão molhada de leite. */
export function useScreenOn(): void {
  useEffect(() => {
    // Navegador sem esse recurso, ou aba escondida, só deixa a tela apagar como sempre.
    activateKeepAwakeAsync(TAG).catch(() => undefined);
    return () => {
      deactivateKeepAwake(TAG).catch(() => undefined);
    };
  }, []);
}
