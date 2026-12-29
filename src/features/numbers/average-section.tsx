// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { addDays, daysFrom } from '@/domain/civil-date';
import { averagePerCow, dailyMilk } from '@/domain/numbers/daily-milk';
import { useHerdBook } from '@/herd-book/herd-book';
import { litersText } from '@/texts/quantities';
import { Text } from '@/ui/components/text';

import { Section } from './section';

const DAYS_IN_WEEK = 7;

export function AverageSection() {
  const { notebook, today } = useHerdBook();
  const averageFrom = (daysAgo: number) =>
    averagePerCow(dailyMilk(notebook.milkings, daysFrom(addDays(today, -daysAgo), DAYS_IN_WEEK)));
  const current = averageFrom(DAYS_IN_WEEK);
  const previous = averageFrom(DAYS_IN_WEEK * 2);
  if (current === null) return null;
  return (
    <Section title="Média por vaca" detail="Por dia, nos últimos 7 dias">
      <Text variant="display">{litersText(current)}</Text>
      {previous !== null && <Text tone="soft">{compareWeeks(current - previous)}</Text>}
    </Section>
  );
}

function compareWeeks(difference: number): string {
  if (difference === 0) return 'Igual à semana anterior.';
  const direction = difference > 0 ? 'a mais' : 'a menos';
  return `${litersText(Math.abs(difference))} ${direction} que na semana anterior.`;
}
