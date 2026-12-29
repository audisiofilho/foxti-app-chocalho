// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { Asset } from 'expo-asset';

import bellSound from '@/assets/sounds/chocalho.wav';

export const canRingBell = true;

let audio: HTMLAudioElement | null = null;

/** Toca o mesmo som que o aviso do celular usa. */
export function ringBell(): void {
  audio ??= new Audio(Asset.fromModule(bellSound).uri);
  audio.currentTime = 0;
  // O navegador pode recusar som antes do primeiro toque na tela. Sem som, o sino só balança.
  audio.play().catch(() => undefined);
}
