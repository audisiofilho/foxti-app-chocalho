// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useRouter } from 'expo-router';

import { routes } from '@/features/routes';
import { useHerdBook } from '@/herd-book/herd-book';
import { Button } from '@/ui/components/button';
import { EmptyState } from '@/ui/components/empty-state';
import { TabScroll } from '@/ui/components/screen';
import { TabHeader } from '@/ui/components/tab-header';

import { AverageSection } from './average-section';
import { BestCows } from './best-cows';
import { DailyMilkSection } from './daily-milk-section';
import { IncomeSection } from './income-section';
import { ReproductionSection } from './reproduction-section';

export function NumbersScreen() {
  const { notebook } = useHerdBook();
  const router = useRouter();
  const hasMilk = notebook.milkings.some(({ yields }) => yields.length > 0);
  return (
    <TabScroll header={<TabHeader title="Números" />}>
      {hasMilk ? (
        <>
          <IncomeSection />
          <DailyMilkSection />
          <AverageSection />
          <BestCows />
        </>
      ) : (
        <EmptyState
          ferro="numbers"
          title="Os números nascem da ordenha"
          text="Depois da primeira ordenha anotada, aqui aparecem o leite do dia, a média por vaca e a renda do mês."
        >
          <Button
            label="Tirar o leite"
            icon="milk"
            size="corral"
            onPress={() => {
              router.push(routes.milking);
            }}
          />
        </EmptyState>
      )}
      <ReproductionSection />
    </TabScroll>
  );
}
