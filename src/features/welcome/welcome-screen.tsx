// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NEW_FARM_SETTINGS } from '@/domain/herd/farm-settings';
import type { MilkingsPerDay } from '@/domain/milk/milking';
import { ProjectFooter } from '@/features/about/project-footer';
import { notebookKeeper } from '@/herd-book/herd-book';
import { currentPeriod, readToday } from '@/platform/clock';
import { createSampleNotebook } from '@/sample/sample-notebook';
import { Button } from '@/ui/components/button';
import { OptionGroup } from '@/ui/components/option-group';
import { Text } from '@/ui/components/text';
import { TextField } from '@/ui/components/text-field';
import { SwingingBell } from '@/ui/ferro/swinging-bell';
import { Sheet } from '@/ui/overlay/sheet';
import { CONTENT_MAX_WIDTH, fonts, space } from '@/ui/theme/scale';
import { themedStyles } from '@/ui/theme/theme';

const BELL_SIZE = 188;

export function WelcomeScreen() {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const [isStarting, setIsStarting] = useState(false);
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + space.huge, paddingBottom: insets.bottom },
      ]}
    >
      <View style={styles.opening}>
        <SwingingBell size={BELL_SIZE} />
        <Text tone="onBrand" headingLevel={1} style={styles.name}>
          Chocalho
        </Text>
        <Text variant="item" tone="onBrand" style={styles.promise}>
          O caderno do rebanho que toca quando a vaca precisa de você.
        </Text>
      </View>
      <View style={styles.choices}>
        <Button
          label="Ver com um rebanho de exemplo"
          size="corral"
          onPress={() => {
            notebookKeeper.replace(createSampleNotebook(readToday(), currentPeriod()));
          }}
        />
        <Button
          label="Começar meu rebanho"
          size="corral"
          tone="outline"
          style={styles.secondChoice}
          onPress={() => {
            setIsStarting(true);
          }}
        />
        <ProjectFooter tone="onBrand" />
      </View>
      {isStarting && (
        <NewFarmSheet
          onClose={() => {
            setIsStarting(false);
          }}
        />
      )}
    </ScrollView>
  );
}

function NewFarmSheet({ onClose }: { onClose: () => void }) {
  const [farmName, setFarmName] = useState('');
  const [milkingsPerDay, setMilkingsPerDay] = useState<MilkingsPerDay>(2);
  const [hasTried, setHasTried] = useState(false);
  const isNameMissing = farmName.trim() === '';
  const start = () => {
    setHasTried(true);
    if (isNameMissing) return;
    notebookKeeper.replace({
      settings: { ...NEW_FARM_SETTINGS, farmName: farmName.trim(), milkingsPerDay },
      animals: [],
      events: [],
      decisions: [],
      milkings: [],
    });
  };
  return (
    <Sheet title="Começar meu rebanho" onClose={onClose}>
      <TextField
        label="Nome da fazenda ou do sítio"
        value={farmName}
        onChangeText={setFarmName}
        placeholder="Sítio Boa Esperança"
        error={hasTried && isNameMissing ? 'Escreva um nome para continuar.' : null}
        autoCapitalize="words"
        maxLength={40}
        onSubmitEditing={start}
      />
      <OptionGroup
        label="Quantas vezes por dia você tira leite?"
        value={milkingsPerDay}
        onChange={setMilkingsPerDay}
        options={[
          { value: 1, label: 'Uma' },
          { value: 2, label: 'Duas' },
          { value: 3, label: 'Três' },
        ]}
      />
      <Button label="Abrir meu caderno" size="corral" onPress={start} />
    </Sheet>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  screen: { flex: 1, backgroundColor: colors.brand },
  content: {
    flexGrow: 1,
    justifyContent: 'space-between',
    gap: space.huge,
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: space.xl,
  },
  opening: { alignItems: 'flex-start', gap: space.m },
  name: { fontFamily: fonts.bold, fontSize: 60, lineHeight: 64, marginTop: space.l },
  promise: { maxWidth: 320, fontFamily: fonts.semiBold },
  choices: { gap: space.m },
  secondChoice: { borderColor: colors.onBrand },
}));
