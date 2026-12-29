// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/ui/components/text';
import { space } from '@/ui/theme/scale';

interface SectionProps {
  title: string;
  detail?: string;
  children: ReactNode;
}

export function Section({ title, detail, children }: SectionProps) {
  return (
    <View style={styles.section}>
      <View>
        <Text variant="section" headingLevel={2}>
          {title}
        </Text>
        {detail && (
          <Text variant="caption" tone="soft">
            {detail}
          </Text>
        )}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ section: { gap: space.m, marginTop: space.huge } });
