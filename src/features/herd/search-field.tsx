// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { TextInput, View } from 'react-native';

import { IconButton } from '@/ui/components/icon-button';
import { Ferro } from '@/ui/ferro/ferro';
import { fonts, radius, space, touchSize } from '@/ui/theme/scale';
import { themedStyles, useTheme } from '@/ui/theme/theme';

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
}

export function SearchField({ value, onChange }: SearchFieldProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.field}>
      <Ferro name="search" size={22} color={colors.inkSoft} />
      <TextInput
        aria-label="Procurar por nome ou brinco"
        placeholder="Nome ou brinco"
        placeholderTextColor={colors.inkSoft}
        value={value}
        onChangeText={onChange}
        autoCorrect={false}
        style={styles.input}
      />
      {value !== '' && (
        <IconButton
          icon="close"
          label="Limpar a busca"
          onPress={() => {
            onChange('');
          }}
          color={colors.ink}
        />
      )}
    </View>
  );
}

const useStyles = themedStyles(({ colors, isDark }) => ({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: touchSize.regular,
    paddingLeft: space.l,
    borderRadius: radius.medium,
    borderWidth: 2,
    borderColor: isDark ? colors.outline : colors.ink,
    backgroundColor: colors.background,
  },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: touchSize.minimum,
    paddingHorizontal: space.m,
    color: colors.ink,
    fontFamily: fonts.semiBold,
    fontSize: 19,
  },
}));
