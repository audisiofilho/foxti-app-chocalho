// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useId } from 'react';
import { TextInput, View } from 'react-native';
import type { TextInputProps } from 'react-native';

import { fonts, radius, space, touchSize } from '../theme/scale';
import { themedStyles, useTheme } from '../theme/theme';
import { Text } from './text';

interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  hint?: string;
  error?: string | null;
}

export function TextField({ label, hint, error, ...props }: TextFieldProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  const labelId = useId();
  return (
    <View style={styles.field}>
      <Text variant="strong" nativeID={labelId}>
        {label}
      </Text>
      <TextInput
        aria-labelledby={labelId}
        aria-label={label}
        placeholderTextColor={colors.inkSoft}
        selectionColor={colors.milk}
        {...props}
        style={[styles.input, error ? styles.wrong : null]}
      />
      {error ? (
        <Text variant="caption" tone="danger" role="alert">
          {error}
        </Text>
      ) : (
        hint && (
          <Text variant="caption" tone="soft">
            {hint}
          </Text>
        )
      )}
    </View>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  field: { gap: space.s },
  input: {
    minHeight: touchSize.regular,
    paddingHorizontal: space.l,
    borderRadius: radius.medium,
    borderWidth: 2,
    borderColor: colors.outline,
    backgroundColor: colors.background,
    color: colors.ink,
    fontFamily: fonts.semiBold,
    fontSize: 19,
  },
  wrong: { borderColor: colors.dangerText },
}));
