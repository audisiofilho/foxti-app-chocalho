// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { StyleSheet, View } from 'react-native';

import { countOf } from '@/texts/quantities';
import { OptionGroup } from '@/ui/components/option-group';
import { Stepper } from '@/ui/components/stepper';
import { Text } from '@/ui/components/text';
import { space } from '@/ui/theme/scale';

const FIRST_GUESS_DAYS = 3;
const LONGEST_WITHDRAWAL_DAYS = 90;

interface WithdrawalFieldProps {
  value: number | null;
  onChange: (days: number) => void;
}

/** Quem informa é o produtor, com a bula na mão. O aplicativo não sugere número. */
export function WithdrawalField({ value, onChange }: WithdrawalFieldProps) {
  const hasWithdrawal = value === null ? null : value > 0;
  return (
    <View style={styles.field}>
      <OptionGroup
        label="O leite tem carência?"
        value={hasWithdrawal}
        onChange={(isYes) => {
          onChange(isYes ? FIRST_GUESS_DAYS : 0);
        }}
        options={[
          { value: true, label: 'Tem' },
          { value: false, label: 'Não tem' },
        ]}
      />
      {hasWithdrawal && value !== null && (
        <Stepper
          label="Quantos dias?"
          hint="Copie da bula. Conte da última aplicação."
          value={value}
          onChange={onChange}
          minimum={1}
          maximum={LONGEST_WITHDRAWAL_DAYS}
          format={(days) => countOf(days, 'dia', 'dias')}
        />
      )}
      {hasWithdrawal === null && (
        <Text variant="caption" tone="soft">
          Está escrito na bula, em &quot;período de carência&quot;.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({ field: { gap: space.m } });
