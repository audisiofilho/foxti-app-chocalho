// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/ui/components/text';
import { space } from '@/ui/theme/scale';
import { themedStyles } from '@/ui/theme/theme';

/** Fica no alto até a próxima gravação dar certo. */
export function SaveFailure() {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  return (
    <View role="alert" style={[styles.bar, { paddingTop: insets.top + space.m }]}>
      <Text variant="strong" tone="onDanger">
        A última anotação não foi guardada. Libere espaço no aparelho e anote de novo.
      </Text>
    </View>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  bar: {
    paddingHorizontal: space.xl,
    paddingBottom: space.m,
    backgroundColor: colors.danger,
  },
}));
