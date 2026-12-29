// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Text } from '@/ui/components/text';
import { space } from '@/ui/theme/scale';
import { themedStyles } from '@/ui/theme/theme';

export function WheelLegend() {
  const styles = useStyles();
  return (
    <View style={styles.legend}>
      <Entry label="Parto confirmado, com o número do brinco">
        <View style={[styles.mark, styles.confirmed]} />
      </Entry>
      <Entry label="Coberta, falta o toque">
        <View style={[styles.mark, styles.unconfirmed]} />
      </Entry>
      <Entry label="Vacas dando leite no mês. No centro, hoje">
        <View style={styles.milk} />
      </Entry>
    </View>
  );
}

function Entry({ label, children }: { label: string; children: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.entry}>
      <View style={styles.symbol}>{children}</View>
      <Text variant="caption" style={styles.label}>
        {label}
      </Text>
    </View>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  legend: { gap: space.xs },
  entry: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  symbol: { width: 22, alignItems: 'center' },
  label: { flex: 1 },
  mark: { width: 18, height: 18, borderRadius: 9 },
  confirmed: { backgroundColor: colors.tag },
  unconfirmed: { borderWidth: 2, borderColor: colors.ferro },
  milk: { width: 18, height: 14, borderRadius: 3, backgroundColor: colors.milk },
}));
