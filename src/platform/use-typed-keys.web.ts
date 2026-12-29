// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useEffect, useEffectEvent } from 'react';

/** Quem abre a demonstração no computador digita os litros no teclado. */
export function useTypedKeys(onKey: (key: string) => void): void {
  const handleKey = useEffectEvent(onKey);
  useEffect(() => {
    const listen = (event: KeyboardEvent) => {
      const isOnButton = event.target instanceof HTMLElement && event.target.role === 'button';
      const isShortcut = event.ctrlKey || event.metaKey || event.altKey;
      if (!isShortcut && !(isOnButton && event.key === 'Enter')) handleKey(event.key);
    };
    document.addEventListener('keydown', listen);
    return () => {
      document.removeEventListener('keydown', listen);
    };
  }, []);
}
