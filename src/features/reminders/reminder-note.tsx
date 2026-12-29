// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { View } from 'react-native';

import { useHerdBook } from '@/herd-book/herd-book';
import { canRingBell, ringBell } from '@/platform/ring-bell';
import { timeOfDay } from '@/texts/dates';
import { Button } from '@/ui/components/button';
import { Text } from '@/ui/components/text';
import { radius, space } from '@/ui/theme/scale';
import { themedStyles } from '@/ui/theme/theme';

/** No navegador não há aviso do sistema: aqui se explica, e se ouve, o que o celular faz. */
export function ReminderNote() {
  const { notebook } = useHerdBook();
  const styles = useStyles();
  if (!canRingBell) return null;
  return (
    <View style={styles.note}>
      <Text variant="section" headingLevel={2}>
        No celular, ele toca sozinho
      </Text>
      <Text>
        Todo dia às {timeOfDay(notebook.settings.reminder)}, mesmo com o aplicativo fechado e sem
        internet, o aviso chega com este som.
      </Text>
      <Button label="Ouvir o chocalho" icon="sound" tone="outline" onPress={ringBell} />
    </View>
  );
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
