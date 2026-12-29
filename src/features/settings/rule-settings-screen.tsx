// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { StyleSheet, View } from 'react-native';

import { BREEDS } from '@/domain/herd/breed';
import { USUAL_HERD_RULES } from '@/domain/herd/herd-rules';
import { BREED_NAMES } from '@/texts/herd-words';
import { countOf } from '@/texts/quantities';
import { Button } from '@/ui/components/button';
import { Screen } from '@/ui/components/screen';
import { Stepper } from '@/ui/components/stepper';
import { Text } from '@/ui/components/text';
import { useNotice } from '@/ui/overlay/notice';
import { space } from '@/ui/theme/scale';

import { useSettings } from './use-settings';

const RULE_FIELDS = [
  {
    key: 'restDaysAfterCalving',
    label: 'Descanso depois do parto',
    hint: 'Antes de cobrir de novo.',
    minimum: 30,
    maximum: 120,
    step: 5,
  },
  {
    key: 'pregnancyCheckDays',
    label: 'Toque depois da cobertura',
    hint: 'Com ultrassom, dá para fazer com 30 dias.',
    minimum: 25,
    maximum: 90,
    step: 5,
  },
  {
    key: 'dryPeriodDays',
    label: 'Secar antes do parto',
    hint: 'O costume é 60 dias.',
    minimum: 40,
    maximum: 90,
    step: 5,
  },
  {
    key: 'weaningDays',
    label: 'Desmama da bezerra',
    hint: 'Contando do nascimento.',
    minimum: 40,
    maximum: 240,
    step: 10,
  },
] as const;

const GESTATION_LIMITS = { minimum: 265, maximum: 300 };

/** Mudou o prazo, os avisos se refazem: eles nascem da história, e não ficam gravados. */
export function RuleSettingsScreen() {
  const showNotice = useNotice();
  const { changeRules, settings } = useSettings();
  const { rules } = settings;
  const days = (count: number) => countOf(count, 'dia', 'dias');
  return (
    <Screen title="Prazos do rebanho">
      <View style={styles.fields}>
        <Text tone="soft">
          Os números de costume vêm da Embrapa. Mude se o seu veterinário mandar: os avisos se
          refazem na hora.
        </Text>
        {RULE_FIELDS.map(({ key, ...field }) => (
          <Stepper
            key={key}
            {...field}
            value={rules[key]}
            onChange={(value) => {
              changeRules({ [key]: value });
            }}
            format={days}
          />
        ))}
        <View style={styles.breeds}>
          <Text variant="section" headingLevel={2}>
            Gestação por raça
          </Text>
          {BREEDS.map((breed) => (
            <Stepper
              key={breed}
              label={BREED_NAMES[breed]}
              value={rules.gestationDays[breed]}
              onChange={(value) => {
                changeRules({ gestationDays: { ...rules.gestationDays, [breed]: value } });
              }}
              {...GESTATION_LIMITS}
              format={days}
            />
          ))}
        </View>
        <Button
          label="Voltar aos prazos de costume"
          tone="outline"
          size="corral"
          onPress={() => {
            changeRules(USUAL_HERD_RULES);
            showNotice({ text: 'Prazos de costume de volta.' });
          }}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fields: { gap: space.xl },
  breeds: { gap: space.l, marginTop: space.m },
});
