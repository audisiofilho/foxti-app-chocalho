// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { priceOn } from '@/domain/numbers/daily-milk';
import { monthIncomeUntil } from '@/domain/numbers/month-income';
import { routes } from '@/features/routes';
import { useHerdBook } from '@/herd-book/herd-book';
import { dayAndMonth, monthName } from '@/texts/dates';
import { litersText, money, roundMoney } from '@/texts/quantities';
import { Button } from '@/ui/components/button';
import { Text } from '@/ui/components/text';
import { fonts, space } from '@/ui/theme/scale';
import { themedStyles } from '@/ui/theme/theme';

import { Section } from './section';

/** O número que o produtor abre o aplicativo para ver. */
export function IncomeSection() {
  const styles = useStyles();
  const router = useRouter();
  const { notebook, today } = useHerdBook();
  const { milkPrices } = notebook.settings;
  const income = monthIncomeUntil(today, notebook.milkings, milkPrices);
  const month = monthName(income.month);
  const openSettings = () => {
    router.push(routes.settings);
  };
  if (milkPrices.length === 0) {
    return (
      <Section title={`Renda do leite em ${month}`}>
        <Text>Diga quanto o laticínio paga pelo litro e a conta sai sozinha.</Text>
        <Button label="Informar o preço do litro" tone="outline" onPress={openSettings} />
      </Section>
    );
  }
  return (
    <Section title={`Renda do leite em ${month}`} detail={`Até ${dayAndMonth(income.through)}`}>
      <View>
        <Text style={styles.amount} maxFontSizeMultiplier={1}>
          {roundMoney(income.cents)}
        </Text>
        <Text>
          {litersText(income.tankDeciliters)} no tanque, a{' '}
          {money(priceOn(income.through, milkPrices))} o litro.
        </Text>
        {income.previousCents !== null && (
          <Text tone="soft">{comparePrevious(income.cents - income.previousCents)}</Text>
        )}
      </View>
    </Section>
  );
}

function comparePrevious(difference: number): string {
  if (difference === 0) return 'Igual ao mês anterior, no mesmo dia.';
  const direction = difference > 0 ? 'a mais' : 'a menos';
  return `${roundMoney(Math.abs(difference))} ${direction} que no mês anterior, até o mesmo dia.`;
}

const useStyles = themedStyles(() => ({
  amount: { fontFamily: fonts.bold, fontSize: 60, lineHeight: 64, marginBottom: space.xs },
}));
