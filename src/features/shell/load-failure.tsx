// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { View } from 'react-native';

import { Button } from '@/ui/components/button';
import { Text } from '@/ui/components/text';
import { space } from '@/ui/theme/scale';
import { themedStyles } from '@/ui/theme/theme';

export function LoadFailure({ onRetry }: { onRetry: () => void }) {
  const styles = useStyles();
  return (
    <View style={styles.screen}>
      <Text variant="title" headingLevel={1}>
        O caderno não abriu
      </Text>
      <Text>
        O que você anotou continua guardado no aparelho. Feche outros aplicativos e tente de novo.
      </Text>
      <Button label="Tentar de novo" onPress={onRetry} />
    </View>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  screen: {
    flex: 1,
    justifyContent: 'center',
    gap: space.l,
    padding: space.xxl,
    backgroundColor: colors.background,
  },
}));
