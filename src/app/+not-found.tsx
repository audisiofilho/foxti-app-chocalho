// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { Button } from '@/ui/components/button';
import { Text } from '@/ui/components/text';
import { Ferro } from '@/ui/ferro/ferro';
import { space } from '@/ui/theme/scale';
import { themedStyles } from '@/ui/theme/theme';

export default function NotFoundScreen() {
  const router = useRouter();
  const styles = useStyles();
  return (
    <View style={styles.screen}>
      <Ferro name="search" size={72} />
      <Text variant="title" headingLevel={1}>
        Essa página não existe
      </Text>
      <Text>O endereço pode ter mudado ou faltado uma letra.</Text>
      <Button
        label="Abrir o Chocalho"
        onPress={() => {
          router.replace('/');
        }}
      />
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
