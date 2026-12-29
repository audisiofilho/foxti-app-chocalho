// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { Linking, StyleSheet, View } from 'react-native';

import { useReminderPermission } from '@/features/reminders/use-reminder-permission';
import { ReminderNote } from '@/features/reminders/reminder-note';
import { hasSystemReminders, ringNow } from '@/platform/reminders';
import { timeOfDay } from '@/texts/dates';
import { Button } from '@/ui/components/button';
import { OptionGroup } from '@/ui/components/option-group';
import { Screen } from '@/ui/components/screen';
import { Stepper } from '@/ui/components/stepper';
import { Text } from '@/ui/components/text';
import { space } from '@/ui/theme/scale';

import { useSettings } from './use-settings';

const MINUTES_PER_HOUR = 60;
const EARLIEST = 3 * MINUTES_PER_HOUR;
const LATEST = 21 * MINUTES_PER_HOUR;
const HALF_HOUR = 30;

export function ReminderSettingsScreen() {
  const { change, settings } = useSettings();
  const { reminder } = settings;
  const toTime = (minutes: number) => ({
    hour: Math.floor(minutes / MINUTES_PER_HOUR),
    minute: minutes % MINUTES_PER_HOUR,
  });
  return (
    <Screen title="Hora do aviso">
      <View style={styles.fields}>
        <Text tone="soft">
          Um toque por dia, só quando há o que fazer. O que atrasou entra de novo no dia seguinte.
        </Text>
        <OptionGroup
          label="O chocalho toca?"
          value={reminder.isOn}
          onChange={(isOn) => {
            change({ reminder: { ...reminder, isOn } });
          }}
          options={[
            { value: true, label: 'Toca', icon: 'bell' },
            { value: false, label: 'Fica quieto' },
          ]}
        />
        {reminder.isOn && (
          <Stepper
            label="Que horas?"
            hint="Antes da primeira ordenha dá tempo de se organizar."
            value={reminder.hour * MINUTES_PER_HOUR + reminder.minute}
            onChange={(minutes) => {
              change({ reminder: { ...reminder, ...toTime(minutes) } });
            }}
            minimum={EARLIEST}
            maximum={LATEST}
            step={HALF_HOUR}
            format={(minutes) => timeOfDay(toTime(minutes))}
          />
        )}
        <ReminderNote />
        {hasSystemReminders && <PhoneReminders />}
      </View>
    </Screen>
  );
}

function PhoneReminders() {
  const { permission } = useReminderPermission();
  if (permission === 'denied') {
    return (
      <View style={styles.phone}>
        <Text variant="strong" tone="danger">
          Os avisos do Chocalho estão bloqueados nos ajustes do celular.
        </Text>
        <Button label="Abrir os ajustes" onPress={() => void Linking.openSettings()} />
      </View>
    );
  }
  if (permission !== 'granted') return null;
  return (
    <Button
      label="Tocar agora para testar"
      icon="sound"
      tone="outline"
      onPress={() =>
        void ringNow({ title: 'O chocalho está tocando', body: 'É assim que o aviso chega.' })
      }
    />
  );
}

const styles = StyleSheet.create({
  fields: { gap: space.xxl },
  phone: { gap: space.m },
});
