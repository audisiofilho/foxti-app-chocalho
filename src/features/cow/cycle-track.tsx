// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { View } from 'react-native';

import type { CycleStatus, Stage } from '@/domain/cycle/cycle';
import { STAGE_NAMES } from '@/texts/herd-words';
import { Text } from '@/ui/components/text';
import { Ferro } from '@/ui/ferro/ferro';
import type { FerroName } from '@/ui/ferro/ferro-shapes';
import { fonts, space } from '@/ui/theme/scale';
import { themedStyles, useTheme } from '@/ui/theme/theme';

interface Step {
  stage: Stage;
  ferro: FerroName;
}

const COW_STEPS: readonly Step[] = [
  { stage: 'fresh', ferro: 'calving' },
  { stage: 'open', ferro: 'cow' },
  { stage: 'bred', ferro: 'mating' },
  { stage: 'pregnant', ferro: 'pregnant' },
  { stage: 'dry', ferro: 'dryOff' },
];

const HEIFER_STEPS: readonly Step[] = [
  { stage: 'heifer', ferro: 'heifer' },
  { stage: 'bred', ferro: 'mating' },
  { stage: 'pregnant', ferro: 'pregnant' },
  { stage: 'fresh', ferro: 'calving' },
];

const MARK_SIZE = 52;

/** O caminho de um parto ao outro, com a vaca no lugar dela. */
export function CycleTrack({ cycle }: { cycle: CycleStatus }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const isHeifer = cycle.stage === 'heifer';
  const steps = isHeifer ? HEIFER_STEPS : COW_STEPS;
  const current =
    isHeifer && cycle.reproduction.kind !== 'open' ? cycle.reproduction.kind : cycle.stage;
  if (!steps.some(({ stage }) => stage === current)) return null;
  return (
    <View
      role="img"
      aria-label={`Está ${STAGE_NAMES[current].toLowerCase()}, no caminho de ${steps
        .map(({ stage }) => STAGE_NAMES[stage].toLowerCase())
        .join(', ')}`}
      style={styles.track}
    >
      <View style={styles.line} />
      {steps.map(({ stage, ferro }) => {
        const isCurrent = stage === current;
        return (
          <View key={stage} style={styles.step}>
            <View style={[styles.mark, isCurrent && styles.currentMark]}>
              <Ferro name={ferro} size={30} color={isCurrent ? colors.onTag : colors.inkSoft} />
            </View>
            <Text
              variant="caption"
              tone={isCurrent ? 'ink' : 'soft'}
              style={isCurrent && styles.currentName}
              maxFontSizeMultiplier={1.1}
            >
              {STAGE_NAMES[stage]}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  track: { flexDirection: 'row', justifyContent: 'space-between' },
  line: {
    position: 'absolute',
    left: MARK_SIZE / 2,
    right: MARK_SIZE / 2,
    top: MARK_SIZE / 2 - 1,
    height: 2,
    backgroundColor: colors.line,
  },
  step: { alignItems: 'center', gap: space.xs },
  mark: {
    width: MARK_SIZE,
    height: MARK_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: MARK_SIZE / 2,
    backgroundColor: colors.background,
  },
  currentMark: { backgroundColor: colors.tag },
  currentName: { fontFamily: fonts.bold },
}));
