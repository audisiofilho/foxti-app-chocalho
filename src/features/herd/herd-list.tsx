// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { HERD_FILTERS, matchesFilter, matchesSearch } from '@/domain/herd/herd-filter';
import type { HerdFilter } from '@/domain/herd/herd-filter';
import { routes } from '@/features/routes';
import { useHerdBook } from '@/herd-book/herd-book';
import { animalLabel } from '@/texts/herd-words';
import { Button } from '@/ui/components/button';
import { Chip } from '@/ui/components/chip';
import { EmptyState } from '@/ui/components/empty-state';
import { space } from '@/ui/theme/scale';
import { themedStyles } from '@/ui/theme/theme';

import { AnimalRow } from './animal-row';
import { SearchField } from './search-field';

const FILTER_NAMES: Readonly<Record<HerdFilter, string>> = {
  all: 'Todos',
  milking: 'Em leite',
  dry: 'Secas',
  pregnant: 'Prenhes',
  open: 'Vazias',
  heifers: 'Novilhas',
  calves: 'Bezerras',
  males: 'Machos',
};

export function HerdList() {
  const styles = useStyles();
  const router = useRouter();
  const { herd } = useHerdBook();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<HerdFilter>('all');
  const countIn = (candidate: HerdFilter) =>
    herd.active.filter((member) => matchesFilter(member, candidate)).length;
  const shown = herd.active
    .filter(
      (member) => matchesFilter(member, filter) && matchesSearch(member.history.animal, search),
    )
    .sort((first, second) =>
      animalLabel(first.history.animal).localeCompare(animalLabel(second.history.animal), 'pt-BR'),
    );
  if (herd.active.length === 0) {
    return (
      <EmptyState
        ferro="cow"
        title="Nenhum animal ainda"
        text="Cadastre as vacas em leite primeiro. As outras entram com calma."
      >
        <Button
          label="Cadastrar uma vaca"
          size="corral"
          onPress={() => {
            router.push(routes.newAnimal);
          }}
        />
      </EmptyState>
    );
  }
  return (
    <View style={styles.list}>
      <SearchField value={search} onChange={setSearch} />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filters}
        contentContainerStyle={styles.filterRow}
      >
        {HERD_FILTERS.filter((candidate) => candidate === filter || countIn(candidate) > 0).map(
          (candidate) => (
            <Chip
              key={candidate}
              label={`${FILTER_NAMES[candidate]} ${countIn(candidate)}`}
              isChosen={candidate === filter}
              onPress={() => {
                setFilter(candidate);
              }}
            />
          ),
        )}
      </ScrollView>
      <View>
        {shown.map((member) => (
          <AnimalRow
            key={member.history.animal.id}
            member={member}
            onPress={() => {
              router.push(routes.animal(member.history.animal.id));
            }}
          />
        ))}
      </View>
      {shown.length === 0 && (
        <EmptyState
          ferro="search"
          title="Ninguém com esse nome"
          text="Confira a escrita ou procure pelo número do brinco."
        >
          <Button
            label="Ver todos os animais"
            tone="outline"
            onPress={() => {
              setSearch('');
              setFilter('all');
            }}
          />
        </EmptyState>
      )}
    </View>
  );
}

const useStyles = themedStyles(() => ({
  list: { paddingTop: space.xl },
  // Os filtros vão até a borda da tela, para mostrar que há mais ao lado.
  filters: { marginVertical: space.l, marginHorizontal: -space.xl, flexGrow: 0 },
  filterRow: { gap: space.s, paddingHorizontal: space.xl },
}));
