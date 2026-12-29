// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { routes } from '@/features/routes';
import { Text } from '@/ui/components/text';
import { TextField } from '@/ui/components/text-field';
import { FarmBrandMark } from '@/ui/ferro/farm-brand-mark';
import { radius, space } from '@/ui/theme/scale';
import { themedStyles, useTheme } from '@/ui/theme/theme';

import { useSettings } from './use-settings';

export function FarmCard() {
  const { colors } = useTheme();
  const styles = useStyles();
  const router = useRouter();
  const { change, settings } = useSettings();
  const [name, setName] = useState(settings.farmName);
  const isEmpty = name.trim() === '';
  return (
    <View style={styles.card}>
      <Pressable
        role="link"
        onPress={() => {
          router.push(routes.brand);
        }}
        style={({ pressed }) => [styles.brand, pressed && styles.pressed]}
      >
        <FarmBrandMark brand={settings.brand} size={92} color={colors.onBrand} />
        <Text variant="strong" tone="onBrand" style={styles.draw}>
          {settings.brand.length === 0 ? 'Desenhar o meu ferro' : 'Mudar o ferro'}
        </Text>
      </Pressable>
      <TextField
        label="Nome da fazenda ou do sítio"
        value={name}
        onChangeText={setName}
        onEndEditing={() => {
          if (!isEmpty) change({ farmName: name.trim() });
        }}
        error={isEmpty ? 'Escreva um nome. Ele assina o alto e os relatórios.' : null}
        autoCapitalize="words"
        maxLength={40}
      />
    </View>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  card: { gap: space.l },
  brand: {
    alignItems: 'center',
    gap: space.m,
    padding: space.xl,
    borderRadius: radius.large,
    backgroundColor: colors.brand,
  },
  draw: { textDecorationLine: 'underline' },
  pressed: { opacity: 0.8 },
}));
