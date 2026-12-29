// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Ferro } from '../ferro/ferro';
import type { FerroName } from '../ferro/ferro-shapes';
import { space } from '../theme/scale';
import { Text } from './text';

interface EmptyStateProps {
  ferro: FerroName;
  title: string;
  text: string;
  /** O que fazer a partir daqui. */
  children?: ReactNode;
}

export function EmptyState({ ferro, title, text, children }: EmptyStateProps) {
  return (
    <View style={styles.empty}>
      <Ferro name={ferro} size={72} thickness={3.2} />
      <Text variant="title" headingLevel={2}>
        {title}
      </Text>
      <Text tone="soft" style={styles.text}>
        {text}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { gap: space.m, paddingVertical: space.huge },
  text: { maxWidth: 360, marginBottom: space.m },
});
