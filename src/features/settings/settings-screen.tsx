// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { priceOn } from '@/domain/numbers/daily-milk';
import { ProjectFooter } from '@/features/about/project-footer';
import { routes } from '@/features/routes';
import { useHerdBook } from '@/herd-book/herd-book';
import { timeOfDay } from '@/texts/dates';
import { countOf, money } from '@/texts/quantities';
import { Button } from '@/ui/components/button';
import { OptionGroup } from '@/ui/components/option-group';
import { Screen } from '@/ui/components/screen';
import { space } from '@/ui/theme/scale';
import { themedStyles } from '@/ui/theme/theme';

import { FarmCard } from './farm-card';
import { RestartSheet } from './restart-sheet';
import { SettingsRow } from './settings-row';
import { useSettings } from './use-settings';

export function SettingsScreen() {
  const styles = useStyles();
  const router = useRouter();
  const { today } = useHerdBook();
  const { change, settings } = useSettings();
  const [isRestarting, setIsRestarting] = useState(false);
  const { isSample, milkPrices, milkingsPerDay, reminder, rules, theme } = settings;
  const price = priceOn(today, milkPrices);
  return (
    <Screen title="Ajustes">
      <FarmCard />
      <View style={styles.rows}>
        <SettingsRow
          ferro="milk"
          title="Ordenha e preço do litro"
          detail={`${countOf(milkingsPerDay, 'ordenha', 'ordenhas')} por dia, ${price > 0 ? `${money(price)} o litro` : 'sem preço'}`}
          onPress={() => {
            router.push(routes.milkSettings);
          }}
        />
        <SettingsRow
          ferro="bell"
          title="Hora do aviso"
          detail={reminder.isOn ? `Todo dia às ${timeOfDay(reminder)}` : 'Desligado'}
          onPress={() => {
            router.push(routes.reminderSettings);
          }}
        />
        <SettingsRow
          ferro="calendar"
          title="Prazos do rebanho"
          detail={`Toque com ${rules.pregnancyCheckDays} dias, secagem ${rules.dryPeriodDays} antes do parto`}
          onPress={() => {
            router.push(routes.ruleSettings);
          }}
        />
        <SettingsRow
          ferro="file"
          title="Relatório para o veterinário"
          detail="Em PDF ou planilha"
          onPress={() => {
            router.push(routes.report);
          }}
        />
        <SettingsRow
          ferro="share"
          title="Cópia de segurança"
          detail="Guardar o caderno ou trazer de volta"
          onPress={() => {
            router.push(routes.backup);
          }}
        />
      </View>
      <OptionGroup
        label="Aparência"
        value={theme}
        onChange={(next) => {
          change({ theme: next });
        }}
        options={[
          { value: 'light', label: 'Clara', icon: 'sun' },
          { value: 'dark', label: 'Escura', icon: 'moon' },
          { value: 'system', label: 'Do aparelho' },
        ]}
      />
      <Button
        label={isSample ? 'Sair do exemplo e começar o meu' : 'Apagar tudo e recomeçar'}
        tone="outline"
        size="corral"
        style={styles.restart}
        onPress={() => {
          setIsRestarting(true);
        }}
      />
      <ProjectFooter />
      {isRestarting && (
        <RestartSheet
          onClose={() => {
            setIsRestarting(false);
          }}
        />
      )}
    </Screen>
  );
}

const useStyles = themedStyles(() => ({
  rows: { marginTop: space.xl, marginBottom: space.xxl },
  restart: { marginTop: space.xxl, marginBottom: space.l },
}));
