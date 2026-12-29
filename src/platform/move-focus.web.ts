// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

/** Leva o teclado para a folha aberta sem deixar o navegador rolar a tela por baixo dela. */
export function moveFocusTo(view: unknown): void {
  if (view instanceof HTMLElement) view.focus({ preventScroll: true });
}
