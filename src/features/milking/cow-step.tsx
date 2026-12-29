// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Animal } from '@/domain/herd/animal';
import { pressKey, readEntry, suggestPlausible, writeEntry } from '@/domain/milk/liters-entry';
import type { LitersKey } from '@/domain/milk/liters-entry';
import type { MilkRestriction } from '@/domain/milk/milk-restriction';
import type { MilkDestination, MilkYield } from '@/domain/milk/milking';
import { useTypedKeys } from '@/platform/use-typed-keys';
import { animalLabel } from '@/texts/herd-words';
import { releaseText } from '@/texts/milking-texts';
import { Button } from '@/ui/components/button';
import { EarTag } from '@/ui/components/ear-tag';
import { Text } from '@/ui/components/text';
import { CONTENT_MAX_WIDTH, fonts, space } from '@/ui/theme/scale';
import { themedStyles, useTheme } from '@/ui/theme/theme';

import { ImplausibleSheet } from './implausible-sheet';
import { Keypad } from './keypad';
import { SetAsideButton } from './set-aside-button';
import { useCorralLayout } from './use-corral-layout';

interface CowStepProps {
  animal: Animal;
  restriction: MilkRestriction | null;
  /** O que já foi anotado para ela nesta ordenha, quando se volta para corrigir. */
  recorded: MilkYield | null;
  hint: string;
  isLast: boolean;
  onRecord: (deciliters: number, destination: MilkDestination) => void;
  onSkip: () => void;
  onBack: (() => void) | null;
  /** Recebe a cor do texto, que muda quando o leite é de descarte. */
  renderHeader: (isDiscard: boolean) => ReactNode;
}

/** A tela do curral: uma vaca, o valor enorme e as teclas. */
export function CowStep(props: CowStepProps) {
  const { animal, restriction, recorded, hint, isLast, onRecord, onSkip, onBack } = props;
  const { colors } = useTheme();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const [entry, setEntry] = useState(recorded ? writeEntry(recorded.deciliters) : '');
  const [isSetAside, setIsSetAside] = useState(recorded?.destination === 'discard');
  const [isMissing, setIsMissing] = useState(false);
  const [isDoubtful, setIsDoubtful] = useState(false);
  const isDiscard = restriction !== null || isSetAside;
  const ink = isDiscard ? colors.onDanger : colors.ink;
  const deciliters = readEntry(entry);

  const restrictionHint = restriction && `Vai para o descarte. ${releaseText(restriction)}`;

  const press = (key: LitersKey) => {
    setIsMissing(false);
    setEntry((current) => pressKey(current, key));
  };
  const confirm = (value: number) => {
    onRecord(value, isDiscard ? 'discard' : 'tank');
  };
  const finish = () => {
    if (deciliters === null) setIsMissing(true);
    else if (suggestPlausible(deciliters) !== null) setIsDoubtful(true);
    else confirm(deciliters);
  };
  useTypedKeys((typed) => {
    if (isDoubtful) return;
    if (typed === 'Enter') finish();
    else if (typed === 'Backspace') press('erase');
    else if (typed === ',' || typed === '.') press(',');
    else if (/^\d$/.test(typed)) press(typed as LitersKey);
  });

  const name = animalLabel(animal);
  const { isCompact, keyHeight, nameSize, valueSize } = useCorralLayout(name);
  return (
    <View style={styles.screen}>
      <View style={[styles.top, { paddingTop: insets.top }, isDiscard && styles.discard]}>
        <View style={styles.width}>
          {props.renderHeader(isDiscard)}
          <View style={[styles.cow, isCompact && styles.compactCow]}>
            <Text
              headingLevel={1}
              numberOfLines={2}
              maxFontSizeMultiplier={1.1}
              style={[styles.name, { color: ink, fontSize: nameSize, lineHeight: nameSize * 1.02 }]}
            >
              {name}
            </Text>
            <EarTag tag={animal.tag} size="large" />
          </View>
          <Text
            variant={isMissing ? 'strong' : 'body'}
            role={isMissing ? 'alert' : undefined}
            style={[styles.hint, { color: isDiscard ? ink : colors.inkSoft }]}
          >
            {isMissing ? 'Digite os litros ou toque em Pular.' : (restrictionHint ?? hint)}
          </Text>
        </View>
        <View style={[styles.width, styles.value, isCompact && styles.compactValue]}>
          <View style={styles.measure} aria-live="polite">
            <Text
              maxFontSizeMultiplier={1}
              style={[
                styles.liters,
                { color: ink, fontSize: valueSize, lineHeight: valueSize * 1.04 },
                entry === '' && !isDiscard && styles.ghost,
              ]}
            >
              {entry === '' ? '0,0' : entry}
            </Text>
            <Text variant="title" style={{ color: ink }}>
              litros
            </Text>
          </View>
          {restriction === null && (
            <SetAsideButton
              isSetAside={isSetAside}
              isIconOnly={isCompact}
              color={ink}
              onPress={() => {
                setIsSetAside(!isSetAside);
              }}
            />
          )}
        </View>
      </View>
      <View style={[styles.width, styles.bottom, { paddingBottom: insets.bottom + space.m }]}>
        <Keypad keyHeight={keyHeight} onKey={press} />
        <View style={styles.actions}>
          {onBack && (
            <Button
              label=""
              icon="back"
              accessibilityLabel="Voltar para a vaca anterior"
              tone="outline"
              size="corral"
              onPress={onBack}
            />
          )}
          <Button label="Pular" tone="outline" size="corral" onPress={onSkip} />
          <Button
            label={isLast ? 'Fechar' : 'Próxima'}
            size="corral"
            onPress={finish}
            style={styles.next}
          />
        </View>
      </View>
      {isDoubtful && deciliters !== null && (
        <ImplausibleSheet
          deciliters={deciliters}
          onConfirm={confirm}
          onClose={() => {
            setIsDoubtful(false);
          }}
        />
      )}
    </View>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  screen: { flex: 1, backgroundColor: colors.background },
  width: { width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  top: { flex: 1, paddingBottom: space.m },
  discard: { backgroundColor: colors.danger },
  cow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.m,
    marginTop: space.l,
    paddingHorizontal: space.xl,
  },
  compactCow: { marginTop: space.s },
  name: { flex: 1, fontFamily: fonts.bold },
  hint: { paddingHorizontal: space.xl },
  value: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-evenly',
    paddingHorizontal: space.m,
  },
  compactValue: { flexDirection: 'row', justifyContent: 'center', gap: space.l },
  measure: { flexDirection: 'row', alignItems: 'baseline', gap: space.m },
  liters: { fontFamily: fonts.bold },
  ghost: { color: colors.outline },
  bottom: { gap: space.m, paddingTop: space.m, paddingHorizontal: space.xl },
  actions: { flexDirection: 'row', gap: space.s },
  next: { flex: 1 },
}));
