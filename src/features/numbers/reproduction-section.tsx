// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useRouter } from 'expo-router';

import { reproductionNumbers } from '@/domain/numbers/reproduction-numbers';
import { routes } from '@/features/routes';
import { useHerdBook } from '@/herd-book/herd-book';
import { monthsAndDays } from '@/texts/dates';
import { animalLabel } from '@/texts/herd-words';
import { countOf } from '@/texts/quantities';
import { BarList } from '@/ui/charts/bar-list';
import { Text } from '@/ui/components/text';

import { Section } from './section';

/** Do parto até emprenhar: o bom é de 80 a 110 dias (docs/regras-do-rebanho.md). */
const LONGEST_GOOD_DAYS_OPEN = 110;

export function ReproductionSection() {
  const { herd, notebook, today } = useHerdBook();
  const { averageDaysOpen, calvingInterval, daysOpen } = reproductionNumbers(
    herd.histories,
    today,
    notebook.settings.rules,
  );
  const stillOpen = daysOpen.filter(({ isCounting }) => isCounting);
  return (
    <>
      {calvingInterval !== null && (
        <Section title="Intervalo entre partos" detail="Média do rebanho">
          <Text variant="display">{monthsAndDays(calvingInterval, today)}</Text>
          <Text tone="soft">O bom é de 12 a 13 meses. Quanto menor, mais leite no ano.</Text>
        </Section>
      )}
      {averageDaysOpen !== null && (
        <Section title="Dias em aberto" detail="Do parto até emprenhar de novo, na média">
          <Text variant="display">{countOf(averageDaysOpen, 'dia', 'dias')}</Text>
          <Text tone="soft">
            O bom é de 80 a {LONGEST_GOOD_DAYS_OPEN}.
            {stillOpen.length > 0 && ' Estas ainda estão contando:'}
          </Text>
          <OpenCows cows={stillOpen} />
        </Section>
      )}
    </>
  );
}

function OpenCows({ cows }: { cows: ReturnType<typeof reproductionNumbers>['daysOpen'] }) {
  const router = useRouter();
  const { herd } = useHerdBook();
  if (cows.length === 0) return null;
  return (
    <BarList
      items={cows.flatMap(({ animalId, days }) => {
        const animal = herd.members.get(animalId)?.history.animal;
        if (!animal) return [];
        const isLate = days > LONGEST_GOOD_DAYS_OPEN;
        return [
          {
            key: animalId,
            name: animalLabel(animal),
            value: days,
            valueText: countOf(days, 'dia', 'dias'),
            isWarning: isLate,
            ...(isLate && { note: 'Passou da hora. Vale chamar o veterinário' }),
            onPress: () => {
              router.push(routes.animal(animalId));
            },
          },
        ];
      })}
    />
  );
}
