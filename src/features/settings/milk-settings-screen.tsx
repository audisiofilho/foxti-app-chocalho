// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { MilkingsPerDay } from '@/domain/milk/milking';
import { priceOn, withPrice } from '@/domain/numbers/daily-milk';
import { PriceField } from '@/features/register/price-field';
import { useHerdBook } from '@/herd-book/herd-book';
import { countOf } from '@/texts/quantities';
import { Button } from '@/ui/components/button';
import { OptionGroup } from '@/ui/components/option-group';
import { Screen } from '@/ui/components/screen';
import { Stepper } from '@/ui/components/stepper';
import { useNotice } from '@/ui/overlay/notice';
import { space } from '@/ui/theme/scale';

import { useSettings } from './use-settings';

export function MilkSettingsScreen() {
  const { today } = useHerdBook();
  const showNotice = useNotice();
  const { change, changeRules, settings } = useSettings();
  const currentPrice = priceOn(today, settings.milkPrices);
  const [price, setPrice] = useState<number | null>(currentPrice > 0 ? currentPrice : null);
  const isNewPrice = price !== null && price !== currentPrice;
  return (
    <Screen title="Ordenha e preço">
      <View style={styles.fields}>
        <OptionGroup<MilkingsPerDay>
          label="Quantas ordenhas por dia?"
          value={settings.milkingsPerDay}
          onChange={(milkingsPerDay) => {
            change({ milkingsPerDay });
          }}
          options={[
            { value: 1, label: 'Uma' },
            { value: 2, label: 'Duas' },
            { value: 3, label: 'Três' },
          ]}
        />
        <View style={styles.price}>
          <PriceField
            label="Quanto o laticínio paga pelo litro?"
            hint="O preço novo vale de hoje em diante. O leite de antes fica com o preço antigo."
            value={price}
            onChange={setPrice}
          />
          <Button
            label="Guardar o preço"
            isDisabled={!isNewPrice}
            onPress={() => {
              if (price === null) return;
              change({
                milkPrices: withPrice(settings.milkPrices, { since: today, centsPerLiter: price }),
              });
              showNotice({ text: 'Preço guardado. Vale a partir de hoje.' });
            }}
          />
        </View>
        <Stepper
          label="Dias de colostro"
          hint="Depois do parto, o leite não vai para o tanque. Confirme com o laticínio."
          value={settings.rules.colostrumDays}
          onChange={(colostrumDays) => {
            changeRules({ colostrumDays });
          }}
          minimum={3}
          maximum={15}
          format={(days) => countOf(days, 'dia', 'dias')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fields: { gap: space.huge },
  price: { gap: space.m },
});
