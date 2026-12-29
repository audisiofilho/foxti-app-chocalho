// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { useWindowDimensions, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

export interface FrameSize {
  width: number;
  height: number;
}

const FrameSizeContext = createContext<FrameSize | null>(null);

/** Mede o quadro do aplicativo. No computador ele é o aparelho desenhado, e não a janela. */
export function FrameSizeProvider({
  style,
  children,
}: {
  style: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const [size, setSize] = useState<FrameSize | null>(null);
  return (
    <View
      style={style}
      onLayout={({ nativeEvent: { layout } }) => {
        setSize({ width: layout.width, height: layout.height });
      }}
    >
      <FrameSizeContext value={size}>{children}</FrameSizeContext>
    </View>
  );
}

export function useFrameSize(): FrameSize {
  const { width, height } = useWindowDimensions();
  return useContext(FrameSizeContext) ?? { width, height };
}
