// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useLocalSearchParams, useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { isInHerd } from '@/domain/cycle/cycle';
import type { HerdMember } from '@/domain/herd/herd-overview';
import { milkRestrictionOn } from '@/domain/milk/milk-restriction';
import { AnimalRow } from '@/features/herd/animal-row';
import { routes } from '@/features/routes';
import { useHerdBook, useMember } from '@/herd-book/herd-book';
import { cycleExplanation } from '@/texts/cycle-texts';
import { ageText } from '@/texts/dates';
import { BREED_NAMES, animalLabel } from '@/texts/herd-words';
import { releaseText, restrictionReason } from '@/texts/milking-texts';
import { Button } from '@/ui/components/button';
import { EmptyState } from '@/ui/components/empty-state';
import { Screen } from '@/ui/components/screen';
import { Text } from '@/ui/components/text';
import { Ferro } from '@/ui/ferro/ferro';
import { CONTENT_MAX_WIDTH, radius, space } from '@/ui/theme/scale';
import { themedStyles, useTheme } from '@/ui/theme/theme';

import { CowBanner } from './cow-banner';
import { CowDates } from './cow-dates';
import { CowMilk } from './cow-milk';
import { CowTimeline } from './cow-timeline';
import { CycleTrack } from './cycle-track';

export function CowScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const member = useMember(id);
  const router = useRouter();
  if (member) return <CowFile member={member} />;
  return (
    <Screen title="Ficha">
      <EmptyState
        ferro="search"
        title="Esse animal não está no caderno"
        text="Ele pode ter sido apagado, ou o endereço é de outro aparelho."
      >
        <Button
          label="Ver o rebanho"
          onPress={() => {
            router.replace(routes.herd);
          }}
        />
      </EmptyState>
    </Screen>
  );
}

function CowFile({ member }: { member: HerdMember }) {
  const styles = useStyles();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { herd, today } = useHerdBook();
  const { cycle, history } = member;
  const { animal } = history;
  const tasks = herd.tasks.filter(({ animalId }) => animalId === animal.id);
  const calves = [...herd.members.values()].filter(
    (other) => other.history.animal.motherId === animal.id,
  );
  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ paddingBottom: space.huge }}>
        <CowBanner
          animal={animal}
          onEdit={() => {
            router.push(routes.editAnimal(animal.id));
          }}
        />
        <View style={styles.content}>
          <View style={styles.identity}>
            <Text variant="display" headingLevel={1}>
              {animalLabel(animal)}
            </Text>
            <Text tone="soft">
              {[BREED_NAMES[animal.breed], animal.bornOn && ageText(animal.bornOn, today)]
                .filter(Boolean)
                .join(', ')}
            </Text>
            <MotherLink motherId={animal.motherId} />
          </View>
          <TankRestriction member={member} />
          <View style={styles.cycle}>
            <CycleTrack cycle={cycle} />
            <Text>{cycleExplanation(cycle, today)}</Text>
          </View>
          {tasks.length > 0 && (
            <Section title="Próximas datas">
              <CowDates tasks={tasks} />
            </Section>
          )}
          {cycle.milkingSince !== null && isInHerd(cycle) && (
            <Section title="Curva de leite">
              <CowMilk member={member} />
            </Section>
          )}
          {calves.length > 0 && (
            <Section title="Crias">
              {calves.map((calf) => (
                <AnimalRow
                  key={calf.history.animal.id}
                  member={calf}
                  onPress={() => {
                    router.push(routes.animal(calf.history.animal.id));
                  }}
                />
              ))}
            </Section>
          )}
          <Section title="O que já aconteceu">
            {history.events.length === 0 ? (
              <Text tone="soft">Nada anotado ainda. Toque em Registrar quando algo acontecer.</Text>
            ) : (
              <CowTimeline events={history.events} />
            )}
          </Section>
        </View>
      </ScrollView>
      {isInHerd(cycle) && (
        <View style={[styles.footer, { paddingBottom: insets.bottom + space.m }]}>
          <Button
            label={`Registrar com ${animalLabel(animal)}`}
            icon="plus"
            size="corral"
            onPress={() => {
              router.push({ pathname: routes.register, params: { animal: animal.id } });
            }}
          />
        </View>
      )}
    </View>
  );
}

function MotherLink({ motherId }: { motherId: string | null }) {
  const router = useRouter();
  const styles = useStyles();
  const mother = useMember(motherId ?? undefined);
  if (!mother) return null;
  const { animal } = mother.history;
  return (
    <Pressable
      role="link"
      onPress={() => {
        router.push(routes.animal(animal.id));
      }}
      style={styles.mother}
    >
      <Text variant="strong" style={styles.motherName}>
        Filha da {animalLabel(animal)}
      </Text>
    </Pressable>
  );
}

function TankRestriction({ member: { cycle, history } }: { member: HerdMember }) {
  const { colors } = useTheme();
  const styles = useStyles();
  const { notebook, today } = useHerdBook();
  if (cycle.milkingSince === null) return null;
  const restriction = milkRestrictionOn(history, today, notebook.settings.rules);
  if (restriction === null) return null;
  return (
    <View style={styles.restriction}>
      <Ferro name="noTank" size={40} color={colors.onDanger} />
      <View style={styles.restrictionTexts}>
        <Text variant="item" tone="onDanger">
          Não misture no tanque
        </Text>
        <Text tone="onDanger">
          {restrictionReason(restriction)} {releaseText(restriction)}
        </Text>
      </View>
    </View>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.section}>
      <Text variant="section" headingLevel={2}>
        {title}
      </Text>
      {children}
    </View>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  screen: { flex: 1, backgroundColor: colors.background },
  content: {
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center',
    paddingTop: space.huge,
    paddingHorizontal: space.xl,
  },
  identity: { marginBottom: space.xl },
  mother: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' },
  motherName: { textDecorationLine: 'underline' },
  cycle: { gap: space.l },
  restriction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.l,
    marginBottom: space.xl,
    padding: space.l,
    borderRadius: radius.large,
    backgroundColor: colors.danger,
  },
  restrictionTexts: { flex: 1 },
  section: { gap: space.s, marginTop: space.huge },
  footer: {
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center',
    paddingTop: space.m,
    paddingHorizontal: space.xl,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
}));
