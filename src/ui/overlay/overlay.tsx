// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { createContext, useContext, useEffect, useId, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

interface OverlayLayers {
  show(id: string, content: ReactNode): void;
  hide(id: string): void;
}

const OverlayContext = createContext<OverlayLayers | null>(null);

/**
 * Lugar das folhas e avisos que cobrem a tela inteira, inclusive a barra de baixo. O Modal do React
 * Native não serve aqui: no navegador ele sai de dentro do aparelho desenhado.
 */
export function OverlayHost({ children }: { children: ReactNode }) {
  const [contents, setContents] = useState<ReadonlyMap<string, ReactNode>>(new Map());
  const layers = useMemo<OverlayLayers>(
    () => ({
      show: (id, content) => {
        setContents((current) => new Map(current).set(id, content));
      },
      hide: (id) => {
        setContents((current) => new Map([...current].filter(([known]) => known !== id)));
      },
    }),
    [],
  );
  return (
    <OverlayContext value={layers}>
      {children}
      {[...contents].map(([id, content]) => (
        <View key={id} style={styles.layer}>
          {content}
        </View>
      ))}
    </OverlayContext>
  );
}

export function Overlay({ children }: { children: ReactNode }) {
  const layers = useContext(OverlayContext);
  const id = useId();
  useEffect(() => {
    layers?.show(id, children);
  }, [layers, id, children]);
  useEffect(() => () => layers?.hide(id), [layers, id]);
  return null;
}

const styles = StyleSheet.create({
  layer: { ...StyleSheet.absoluteFill, pointerEvents: 'box-none' },
});
