// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useFrameSize } from '@/ui/theme/frame-size';

const ROOMY_HEIGHT = 700;
const KEY_ROWS = 4;
const ROOMY = { keyHeight: 60, largestName: 56, valueSize: 100 };
/** O que a tela baixa gasta com tudo o que não é tecla. */
const COMPACT_HEIGHT_WITHOUT_KEYS = 376;
const COMPACT = { shortestKey: 42, tallestKey: 58, largestName: 42, valueSize: 72 };
const SMALLEST_NAME = 30;
/** Largura que sobra para o nome ao lado do brinco, em vezes a largura média de uma letra. */
const NAME_WIDTH_IN_LETTERS = 430;

export interface CorralLayout {
  isCompact: boolean;
  keyHeight: number;
  nameSize: number;
  valueSize: number;
}

/** Tudo cabe sem rolar, do celular pequeno com a barra do navegador ao grande. */
export function useCorralLayout(name: string): CorralLayout {
  const insets = useSafeAreaInsets();
  const frame = useFrameSize();
  const height = frame.height - insets.top - insets.bottom;
  const isCompact = height < ROOMY_HEIGHT;
  const { largestName, valueSize } = isCompact ? COMPACT : ROOMY;
  const compactKey = Math.floor((height - COMPACT_HEIGHT_WITHOUT_KEYS) / KEY_ROWS);
  return {
    isCompact,
    keyHeight: isCompact
      ? clamp(compactKey, COMPACT.shortestKey, COMPACT.tallestKey)
      : ROOMY.keyHeight,
    nameSize: clamp(NAME_WIDTH_IN_LETTERS / name.length, SMALLEST_NAME, largestName),
    valueSize,
  };
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}
