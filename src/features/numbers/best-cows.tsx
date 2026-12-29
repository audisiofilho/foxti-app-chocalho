// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useRouter } from 'expo-router';
import { useState } from 'react';

import { addDays } from '@/domain/civil-date';
import { rankCows } from '@/domain/numbers/daily-milk';
import { routes } from '@/features/routes';
import { useHerdBook } from '@/herd-book/herd-book';
import { animalLabel } from '@/texts/herd-words';
import { litersText } from '@/texts/quantities';
import { BarList } from '@/ui/charts/bar-list';
import { Button } from '@/ui/components/button';
import { AnimalPortrait } from '@/ui/portrait/animal-portrait';

import { Section } from './section';

const DAYS_IN_WEEK = 7;
const COWS_SHOWN = 5;

export function BestCows() {
  const router = useRouter();
  const { herd, notebook, today } = useHerdBook();
  const [isComplete, setIsComplete] = useState(false);
  const weekAgo = addDays(today, -DAYS_IN_WEEK);
  const ranking = rankCows(
    notebook.milkings.filter(({ date }) => date >= weekAgo && date < today),
  ).flatMap(({ animalId, decilitersPerDay }) => {
    const animal = herd.members.get(animalId)?.history.animal;
    return animal ? [{ animal, decilitersPerDay }] : [];
  });
  if (ranking.length === 0) return null;
  const shown = isComplete ? ranking : ranking.slice(0, COWS_SHOWN);
  return (
    <Section title="Quem dá mais leite" detail="Média por dia, nos últimos 7 dias">
      <BarList
        items={shown.map(({ animal, decilitersPerDay }) => ({
          key: animal.id,
          name: animalLabel(animal),
          value: decilitersPerDay,
          valueText: litersText(decilitersPerDay),
          leading: <AnimalPortrait animal={animal} size={40} />,
          onPress: () => {
            router.push(routes.animal(animal.id));
          },
        }))}
      />
      {ranking.length > COWS_SHOWN && (
        <Button
          label={isComplete ? 'Mostrar só as melhores' : `Ver todas (${ranking.length})`}
          tone="outline"
          onPress={() => {
            setIsComplete(!isComplete);
          }}
        />
      )}
    </Section>
  );
}
