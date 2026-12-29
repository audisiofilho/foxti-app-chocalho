// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';
import { View } from 'react-native';

import { monthOf } from '@/domain/civil-date';
import type { CivilMonth } from '@/domain/civil-date';
import { buildHerdWheel } from '@/domain/wheel/herd-wheel';
import { useHerdBook } from '@/herd-book/herd-book';
import { animalLabel } from '@/texts/herd-words';
import { wheelAdvice, wheelHeadline } from '@/texts/wheel-texts';
import { Text } from '@/ui/components/text';
import { space } from '@/ui/theme/scale';
import { themedStyles } from '@/ui/theme/theme';

import { CalvingsByMonth } from './calvings-by-month';
import { MonthDetail } from './month-detail';
import { WheelDrawing } from './wheel-drawing';
import { WheelLegend } from './wheel-legend';

const LETTERS_WITHOUT_TAG = 2;

/** De relance: em que mês nasce cria e em que mês falta leite. */
export function HerdWheelView() {
  const styles = useStyles();
  const { herd, notebook, today } = useHerdBook();
  const wheel = buildHerdWheel(herd.histories, today, notebook.settings.rules);
  const [selected, setSelected] = useState<CivilMonth>(wheel.shortage?.month ?? monthOf(today));
  const animalOf = (animalId: string) => herd.members.get(animalId)?.history.animal;
  const tagOf = (animalId: string) => {
    const animal = animalOf(animalId);
    if (!animal) return '';
    return animal.tag || animalLabel(animal).slice(0, LETTERS_WITHOUT_TAG);
  };
  const month = wheel.months.find((candidate) => candidate.month === selected);
  return (
    <View style={styles.view}>
      <View>
        <Text variant="title" headingLevel={2}>
          {wheelHeadline(wheel)}
        </Text>
        <Text tone="soft">{wheelAdvice(wheel)}</Text>
      </View>
      <WheelDrawing
        wheel={wheel}
        tagOf={tagOf}
        selected={selected}
        onSelect={setSelected}
        summary={`Roda do ano. ${wheelHeadline(wheel)} A lista de partos por mês está logo abaixo.`}
      />
      <WheelLegend />
      {month && <MonthDetail month={month} calvings={wheel.calvings} />}
      <CalvingsByMonth wheel={wheel} />
    </View>
  );
}

const useStyles = themedStyles(() => ({
  view: { gap: space.xl, paddingTop: space.xl },
}));
