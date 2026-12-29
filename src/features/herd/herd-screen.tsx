// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useLocalSearchParams, useRouter } from 'expo-router';

import { HerdWheelView } from '@/features/wheel/herd-wheel-view';
import { routes } from '@/features/routes';
import { useHerdBook } from '@/herd-book/herd-book';
import { countOf } from '@/texts/quantities';
import { IconButton } from '@/ui/components/icon-button';
import { TabScroll } from '@/ui/components/screen';
import { Segmented } from '@/ui/components/segmented';
import { TabHeader } from '@/ui/components/tab-header';
import { useTheme } from '@/ui/theme/theme';

import { HerdList } from './herd-list';

type HerdView = 'lista' | 'roda';

export function HerdScreen() {
  const { ver } = useLocalSearchParams<{ ver?: string }>();
  const { herd } = useHerdBook();
  const { colors } = useTheme();
  const router = useRouter();
  const view: HerdView = ver === 'roda' ? 'roda' : 'lista';
  return (
    <TabScroll
      header={
        <TabHeader
          title="Rebanho"
          detail={countOf(herd.active.length, 'animal', 'animais')}
          action={
            <IconButton
              icon="plus"
              label="Cadastrar um animal"
              color={colors.onBrand}
              onPress={() => {
                router.push(routes.newAnimal);
              }}
            />
          }
        >
          {herd.active.length > 0 && (
            <Segmented<HerdView>
              label="Como ver o rebanho"
              value={view}
              onChange={(next) => {
                router.setParams({ ver: next });
              }}
              options={[
                { value: 'lista', label: 'Lista', icon: 'list' },
                { value: 'roda', label: 'Roda do ano', icon: 'wheel' },
              ]}
            />
          )}
        </TabHeader>
      }
    >
      {view === 'roda' && herd.active.length > 0 ? <HerdWheelView /> : <HerdList />}
    </TabScroll>
  );
}
