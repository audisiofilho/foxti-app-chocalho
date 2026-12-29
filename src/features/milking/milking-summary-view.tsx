// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useRouter } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { summarizeMilking } from '@/domain/milk/milking-summary';
import type { TurnStatus } from '@/domain/milk/turn-status';
import { routes } from '@/features/routes';
import { useHerdBook } from '@/herd-book/herd-book';
import { TURN_NAMES, animalLabel } from '@/texts/herd-words';
import { comparisonText, dropText } from '@/texts/milking-texts';
import { listOf, litersNumber, litersText } from '@/texts/quantities';
import { Button } from '@/ui/components/button';
import { Text } from '@/ui/components/text';
import { Ferro } from '@/ui/ferro/ferro';
import { CONTENT_MAX_WIDTH, fonts, radius, space } from '@/ui/theme/scale';
import { themedStyles, useTheme } from '@/ui/theme/theme';

import { QueueList } from './queue-sheet';

interface MilkingSummaryViewProps {
  status: TurnStatus;
  onChoose: (animalId: string) => void;
  onClose: () => void;
}

/** O fechamento: quanto foi para o tanque, o que se perdeu e quem precisa de um olhar. */
export function MilkingSummaryView({ status, onChoose, onClose }: MilkingSummaryViewProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { herd, notebook } = useHerdBook();
  const { milking, progress } = status;
  const summary = summarizeMilking(milking, notebook.milkings);
  const nameOf = (animalId: string) => {
    const animal = herd.members.get(animalId)?.history.animal;
    return animal ? animalLabel(animal) : '';
  };
  const discarded = milking.yields.filter(({ destination }) => destination === 'discard');
  const comparison = comparisonText(summary, milking.turn, milking.date);
  const firstSkipped = summary.skippedIds[0];
  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}>
      <Text variant="section" headingLevel={1}>
        {progress.nextId === null
          ? `Ordenha da ${TURN_NAMES[milking.turn]} fechada`
          : `Ordenha da ${TURN_NAMES[milking.turn]} até agora`}
      </Text>
      <View style={styles.total}>
        <Text style={styles.liters} maxFontSizeMultiplier={1}>
          {litersNumber(summary.tank)}
        </Text>
        <Text variant="title">litros no tanque</Text>
      </View>
      {comparison && <Text variant="strong">{comparison}</Text>}

      {progress.nextId !== null && (
        <Button
          label="Continuar a ordenha"
          size="corral"
          onPress={() => {
            if (progress.nextId !== null) onChoose(progress.nextId);
          }}
        />
      )}
      {summary.drops.map((drop) => (
        <View key={drop.animalId} style={styles.finding}>
          <Ferro name="drop" size={36} />
          <View style={styles.findingTexts}>
            <Text variant="strong">{dropText(drop, nameOf(drop.animalId))}</Text>
            <Text variant="caption" tone="soft">
              Costuma dar {litersText(drop.usualDeciliters)} nesse horário
            </Text>
          </View>
          <Button
            label="Ver ficha"
            tone="outline"
            onPress={() => {
              router.push(routes.animal(drop.animalId));
            }}
          />
        </View>
      ))}
      {summary.discard > 0 && (
        <View style={styles.finding}>
          <Ferro name="noTank" size={36} color={colors.dangerText} />
          <View style={styles.findingTexts}>
            <Text variant="strong">{litersText(summary.discard)} de descarte</Text>
            <Text variant="caption" tone="soft">
              {listOf(discarded.map(({ animalId }) => nameOf(animalId)))}
            </Text>
          </View>
        </View>
      )}
      {firstSkipped !== undefined && (
        <View style={styles.finding}>
          <Ferro name="undo" size={36} />
          <View style={styles.findingTexts}>
            <Text variant="strong">Ficou para trás</Text>
            <Text variant="caption" tone="soft">
              {listOf(summary.skippedIds.map(nameOf))}
            </Text>
          </View>
          <Button
            label="Tirar agora"
            tone="outline"
            onPress={() => {
              onChoose(firstSkipped);
            }}
          />
        </View>
      )}
      <Button
        label="Voltar para o caderno"
        size="corral"
        tone={progress.nextId === null ? 'action' : 'outline'}
        onPress={onClose}
      />
      <Text variant="section" headingLevel={2} style={styles.listTitle}>
        Vaca por vaca
      </Text>
      <QueueList status={status} onChoose={onChoose} />
    </ScrollView>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  content: {
    gap: space.l,
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: space.xl,
    paddingTop: space.m,
  },
  total: { marginBottom: -space.s },
  liters: { fontFamily: fonts.bold, fontSize: 88, lineHeight: 88 },
  finding: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.m,
    padding: space.l,
    borderRadius: radius.large,
    backgroundColor: colors.surface,
  },
  findingTexts: { flex: 1 },
  listTitle: { marginTop: space.l },
}));
