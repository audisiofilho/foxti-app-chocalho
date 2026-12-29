// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { OptionGroup } from '@/ui/components/option-group';
import { Text } from '@/ui/components/text';
import { TextField } from '@/ui/components/text-field';
import { space } from '@/ui/theme/scale';

interface WithdrawalFieldProps {
  /** Nulo enquanto o produtor não informa. */
  value: number | null;
  onChange: (days: number | null) => void;
}

/** Quem informa é o produtor, com a bula na mão. O campo começa vazio para não parecer sugestão. */
export function WithdrawalField({ value, onChange }: WithdrawalFieldProps) {
  const [hasWithdrawal, setHasWithdrawal] = useState<boolean | null>(
    value === null ? null : value > 0,
  );
  return (
    <View style={styles.field}>
      <OptionGroup
        label="O leite tem carência?"
        value={hasWithdrawal}
        onChange={(isYes) => {
          setHasWithdrawal(isYes);
          onChange(isYes ? null : 0);
        }}
        options={[
          { value: true, label: 'Tem' },
          { value: false, label: 'Não tem' },
        ]}
      />
      {hasWithdrawal === true && (
        <TextField
          label="Quantos dias?"
          hint="Copie da bula e conte da última aplicação."
          value={value ? String(value) : ''}
          onChangeText={(typed) => {
            const days = Number(typed.replace(/\D/g, ''));
            onChange(days > 0 ? days : null);
          }}
          inputMode="numeric"
          maxLength={2}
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
