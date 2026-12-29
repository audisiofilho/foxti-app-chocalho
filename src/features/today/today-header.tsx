// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { routes } from '@/features/routes';
import { useHerdBook } from '@/herd-book/herd-book';
import { weekdayAndDate } from '@/texts/dates';
import { Text } from '@/ui/components/text';
import { FarmBrandMark } from '@/ui/ferro/farm-brand-mark';
import { Ferro } from '@/ui/ferro/ferro';
import { SwingingBell } from '@/ui/ferro/swinging-bell';
import { CONTENT_MAX_WIDTH, space, touchSize } from '@/ui/theme/scale';
import { themedStyles, useTheme } from '@/ui/theme/theme';

const BELL_SIZE = 148;

/** O ferro da fazenda assina o alto. Embaixo, o chocalho diz quantas coisas há para fazer. */
export function TodayHeader({ count }: { count: number }) {
  const { notebook, today } = useHerdBook();
  const { colors } = useTheme();
  const router = useRouter();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + space.s }]}>
      <View style={styles.content}>
        <Pressable
          role="link"
          aria-label={`Ajustes da ${notebook.settings.farmName}`}
          onPress={() => {
            router.push(routes.settings);
          }}
          style={({ pressed }) => [styles.farm, pressed && styles.pressed]}
        >
          <FarmBrandMark brand={notebook.settings.brand} size={34} color={colors.onBrand} />
          <Text variant="strong" tone="onBrand" style={styles.farmName} numberOfLines={1}>
            {notebook.settings.farmName}
          </Text>
          <Ferro name="settings" size={26} color={colors.onBrand} />
        </Pressable>
        <View style={styles.call}>
          <SwingingBell size={BELL_SIZE} count={count} />
          <View style={styles.texts}>
            <Text variant="title" tone="onBrand" headingLevel={1}>
              {headlineFor(count)}
            </Text>
            <Text variant="strong" tone="onBrand">
              {weekdayAndDate(today)}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

function headlineFor(count: number): string {
  if (count === 0) return 'Tudo em dia';
  return count === 1 ? 'coisa para fazer' : 'coisas para fazer';
}

const useStyles = themedStyles(({ colors }) => ({
  header: { alignItems: 'center', backgroundColor: colors.brand },
  content: {
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    paddingHorizontal: space.xl,
    paddingBottom: space.xl,
  },
  farm: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.m,
    minHeight: touchSize.minimum,
  },
  farmName: { flex: 1 },
  call: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.l,
    marginTop: space.s,
    marginLeft: -space.s,
  },
  texts: { flex: 1, gap: space.xs },
  pressed: { opacity: 0.6 },
}));
