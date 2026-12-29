// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { View } from 'react-native';

import { Ferro } from '@/ui/ferro/ferro';
import { themedStyles, useTheme } from '@/ui/theme/theme';

/** Enquanto o caderno abre. É também o que o navegador mostra antes do JavaScript. */
export function Splash() {
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.screen} aria-label="Abrindo o Chocalho" role="status">
      <Ferro name="bell" size={132} color={colors.onBrand} thickness={2.7} />
    </View>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.brand,
  },
}));
