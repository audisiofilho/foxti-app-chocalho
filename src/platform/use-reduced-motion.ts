// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/** Verdadeiro para quem pediu menos movimento nos ajustes do aparelho. */
export function useReducedMotion(): boolean {
  const [isReduced, setIsReduced] = useState(false);
  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setIsReduced);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setIsReduced);
    return () => {
      subscription.remove();
    };
  }, []);
  return isReduced;
}
