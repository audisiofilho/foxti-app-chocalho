// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { Image, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Animal } from '@/domain/herd/animal';
import { useHerdBook } from '@/herd-book/herd-book';
import { animalLabel } from '@/texts/herd-words';
import { EarTag } from '@/ui/components/ear-tag';
import { IconButton } from '@/ui/components/icon-button';
import { useGoBack } from '@/ui/components/screen';
import { FarmBrandMark } from '@/ui/ferro/farm-brand-mark';
import { Hide } from '@/ui/portrait/animal-portrait';
import { CONTENT_MAX_WIDTH, radius, space } from '@/ui/theme/scale';
import { themedStyles, useTheme } from '@/ui/theme/theme';

const BANNER_HEIGHT = 196;
const HIDE_FRAME = { width: 220, height: 110 };
const BURN_MARK = '#1C120D';

interface CowBannerProps {
  animal: Animal;
  onEdit: () => void;
}

/** O couro da vaca com o ferro da fazenda queimado nele, ou a foto. */
export function CowBanner({ animal, onEdit }: CowBannerProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const goBack = useGoBack();
  const { notebook } = useHerdBook();
  return (
    <View style={{ height: BANNER_HEIGHT + insets.top }}>
      {animal.photo === null ? (
        <View style={styles.fill}>
          <Hide animal={animal} {...HIDE_FRAME} />
        </View>
      ) : (
        <Image
          source={{ uri: animal.photo }}
          style={styles.fill}
          resizeMode="cover"
          alt={`Foto de ${animalLabel(animal)}`}
        />
      )}
      <View style={[styles.content, { paddingTop: insets.top + space.s }]}>
        <View style={styles.buttons}>
          <IconButton
            icon="back"
            label="Voltar"
            onPress={goBack}
            color={colors.ink}
            style={styles.button}
          />
          <IconButton
            icon="edit"
            label={`Mudar o cadastro de ${animalLabel(animal)}`}
            onPress={onEdit}
            color={colors.ink}
            style={styles.button}
          />
        </View>
        <View style={styles.marks}>
          <View style={styles.tag}>
            <EarTag tag={animal.tag} size="large" />
          </View>
          {animal.photo === null && (
            <View style={styles.brand}>
              <FarmBrandMark brand={notebook.settings.brand} size={78} color={BURN_MARK} />
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  fill: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center',
  },
  buttons: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: space.m },
  button: { borderRadius: radius.medium, backgroundColor: colors.background },
  marks: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: space.xl,
  },
  // O brinco fica pendurado na borda do couro, metade para fora.
  tag: { marginBottom: -26 },
  // A marca é mais clara no meio do pelo do que no traço: queimada, não impressa.
  brand: { marginBottom: space.l, opacity: 0.82, transform: [{ rotate: '-7deg' }] },
}));
