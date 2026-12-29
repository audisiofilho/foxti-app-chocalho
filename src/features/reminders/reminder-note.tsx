// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { Linking, View } from 'react-native';

import { INSTALLER_ADDRESS } from '@/features/about/addresses';
import { useHerdBook } from '@/herd-book/herd-book';
import { hasSystemReminders } from '@/platform/reminders';
import { ringBell } from '@/platform/ring-bell';
import { timeOfDay } from '@/texts/dates';
import { Button } from '@/ui/components/button';
import { Text } from '@/ui/components/text';
import { radius, space } from '@/ui/theme/scale';
import { themedStyles } from '@/ui/theme/theme';

import { useReminderPermission } from './use-reminder-permission';

/** No celular, pede para tocar. No navegador, explica e deixa ouvir o que o celular faz. */
export function ReminderNote() {
  return hasSystemReminders ? <PermissionNote /> : <BrowserNote />;
}

function PermissionNote() {
  const styles = useStyles();
  const time = useReminderTime();
  const { ask, permission } = useReminderPermission();
  if (permission !== 'notAsked') return null;
  return (
    <View style={styles.note}>
      <Text variant="section" headingLevel={2}>
        O chocalho pode tocar?
      </Text>
      <Text>Um aviso por dia, às {time}, só quando há o que fazer. Funciona sem internet.</Text>
      <Button label="Deixar tocar" icon="bell" onPress={ask} />
    </View>
  );
}

function BrowserNote() {
  const styles = useStyles();
  const time = useReminderTime();
  return (
    <View style={styles.note}>
      <Text variant="section" headingLevel={2}>
        No celular, ele toca sozinho
      </Text>
      <Text>
        Todo dia às {time}, mesmo com o aplicativo fechado e sem internet, o aviso chega com este
        som.
      </Text>
      <Button label="Ouvir o chocalho" icon="sound" tone="outline" onPress={ringBell} />
      <Button
        label="Baixar para Android"
        icon="download"
        tone="quiet"
        onPress={() => void Linking.openURL(INSTALLER_ADDRESS)}
      />
    </View>
  );
}

function useReminderTime(): string {
  return timeOfDay(useHerdBook().notebook.settings.reminder);
}

const useStyles = themedStyles(({ colors }) => ({
  note: {
    gap: space.m,
    marginTop: space.xxl,
    padding: space.xl,
    borderRadius: radius.large,
    borderWidth: 1,
    borderColor: colors.line,
  },
}));
