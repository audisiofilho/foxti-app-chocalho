// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Animal } from '@/domain/herd/animal';
import type { MilkRestriction } from '@/domain/milk/milk-restriction';
import { animalLabel } from '@/texts/herd-words';
import { releaseText, restrictionReason } from '@/texts/milking-texts';
import { Button } from '@/ui/components/button';
import { EarTag } from '@/ui/components/ear-tag';
import { Text } from '@/ui/components/text';
import { Ferro } from '@/ui/ferro/ferro';
import { CONTENT_MAX_WIDTH, fonts, space } from '@/ui/theme/scale';
import { themedStyles, useTheme } from '@/ui/theme/theme';

interface TankWarningProps {
  animal: Animal;
  restriction: MilkRestriction;
  onUnderstood: () => void;
  onSkip: () => void;
}

/** Toma a tela inteira antes de o balde encostar no tanque. */
export function TankWarning({ animal, restriction, onUnderstood, onSkip }: TankWarningProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + space.xxl, paddingBottom: insets.bottom + space.xl },
      ]}
    >
      <View style={styles.message} role="alert">
        <View style={styles.cow}>
          <Text variant="title" tone="onDanger" style={styles.name}>
            {animalLabel(animal)}
          </Text>
          <EarTag tag={animal.tag} size="small" />
        </View>
        <Ferro name="noTank" size={148} color={colors.onDanger} thickness={3} />
        <Text tone="onDanger" headingLevel={1} style={styles.title}>
          Não misture no tanque
        </Text>
        <Text variant="section" tone="onDanger">
          {restrictionReason(restriction)}
        </Text>
        <Text variant="section" tone="onDanger">
          {releaseText(restriction)}
        </Text>
      </View>
      <View style={styles.actions}>
        <Button label="Vou separar o balde" tone="onDanger" size="corral" onPress={onUnderstood} />
        <Button
          label="Pular esta vaca"
          tone="outline"
          size="corral"
          onPress={onSkip}
          style={styles.skip}
          labelColor={colors.onDanger}
        />
      </View>
    </ScrollView>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  screen: { flex: 1, backgroundColor: colors.danger },
  content: {
    flexGrow: 1,
    justifyContent: 'space-between',
    gap: space.xxl,
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: space.xl,
  },
  message: { gap: space.m },
  cow: { flexDirection: 'row', alignItems: 'center', gap: space.m, marginBottom: space.l },
  name: { flexShrink: 1 },
  title: { fontFamily: fonts.bold, fontSize: 46, lineHeight: 47, marginTop: space.m },
  actions: { gap: space.m },
  skip: { borderColor: colors.onDanger },
}));
