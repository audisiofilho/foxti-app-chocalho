// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { isCivilDate } from '@/domain/civil-date';
import type { CivilDate } from '@/domain/civil-date';
import { lastYieldBefore } from '@/domain/milk/last-yield';
import { TURNS, yieldOf } from '@/domain/milk/milking';
import type { Turn } from '@/domain/milk/milking';
import { routes } from '@/features/routes';
import { useHerdBook } from '@/herd-book/herd-book';
import { currentTurn } from '@/platform/clock';
import { useScreenOn } from '@/platform/use-screen-on';
import { relativeDay } from '@/texts/dates';
import { TURN_NAMES, TURN_SLUGS } from '@/texts/herd-words';
import { lastYieldText } from '@/texts/milking-texts';
import { capitalize } from '@/texts/sentences';
import { useGoBack } from '@/ui/components/screen';
import { useTheme } from '@/ui/theme/theme';

import { CowStep } from './cow-step';
import { EmptyQueue } from './empty-queue';
import { MilkingHeader, ProgressTrack } from './milking-header';
import { MilkingSummaryView } from './milking-summary-view';
import { QueueSheet } from './queue-sheet';
import { TankWarning } from './tank-warning';
import { TurnSheet } from './turn-sheet';
import { useMilkingSession } from './use-milking-session';

export function MilkingScreen() {
  const { dia, hora } = useLocalSearchParams<{ dia?: string; hora?: string }>();
  const { notebook, today } = useHerdBook();
  const date = dia !== undefined && isCivilDate(dia) && dia <= today ? dia : today;
  const turn =
    TURNS.find((candidate) => TURN_SLUGS[candidate] === hora) ??
    currentTurn(notebook.settings.milkingsPerDay);
  return <MilkingOfTurn key={`${date}:${turn}`} date={date} turn={turn} />;
}

type OpenSheet = 'queue' | 'turn' | null;

function MilkingOfTurn({ date, turn }: { date: CivilDate; turn: Turn }) {
  useScreenOn();
  const router = useRouter();
  const close = useGoBack();
  const { colors } = useTheme();
  const { notebook, today } = useHerdBook();
  const insets = useSafeAreaInsets();
  const session = useMilkingSession(date, turn);
  const [warnedIds, setWarnedIds] = useState<readonly string[]>([]);
  const [openSheet, setOpenSheet] = useState<OpenSheet>(null);
  const { current, previousId, status } = session;
  const { milking, queue } = status;
  const title = `${capitalize(TURN_NAMES[turn])} de ${relativeDay(date, today).replace(/^n[oa] /, '')}`;
  const chooseTurn = () => {
    setOpenSheet('turn');
  };

  const content = () => {
    if (queue.length === 0) return <EmptyQueue onClose={close} />;
    if (current === null) {
      return (
        <View style={{ flex: 1, paddingTop: insets.top, backgroundColor: colors.background }}>
          <MilkingHeader title={title} onClose={close} onChooseTurn={chooseTurn} />
          <MilkingSummaryView status={status} onChoose={session.goTo} onClose={close} />
        </View>
      );
    }
    const { animal, stop } = current;
    const recorded = yieldOf(milking, animal.id);
    if (stop.restriction && recorded === null && !warnedIds.includes(animal.id)) {
      return (
        <TankWarning
          animal={animal}
          restriction={stop.restriction}
          onSkip={session.skip}
          onUnderstood={() => {
            setWarnedIds([...warnedIds, animal.id]);
          }}
        />
      );
    }
    const position = queue.indexOf(stop) + 1;
    const pendingCount = status.progress.total - status.progress.milked - status.progress.skipped;
    return (
      <CowStep
        key={animal.id}
        animal={animal}
        restriction={stop.restriction}
        recorded={recorded}
        hint={lastYieldText(lastYieldBefore(milking, notebook.milkings, animal.id), turn, date)}
        isLast={pendingCount <= (recorded ? 0 : 1)}
        onRecord={session.record}
        onSkip={session.skip}
        onBack={
          previousId === null
            ? null
            : () => {
                session.goTo(previousId);
              }
        }
        renderHeader={(isDiscard) => (
          <>
            <MilkingHeader
              title={title}
              onClose={close}
              onChooseTurn={chooseTurn}
              {...(isDiscard && { color: colors.onDanger })}
              queuePosition={{
                label: `${position} de ${queue.length}`,
                onPress: () => {
                  setOpenSheet('queue');
                },
              }}
            />
            <ProgressTrack
              queue={queue}
              milking={milking}
              currentId={animal.id}
              isOnDanger={isDiscard}
            />
          </>
        )}
      />
    );
  };

  return (
    <>
      {content()}
      {openSheet === 'queue' && (
        <QueueSheet
          status={status}
          onClose={() => {
            setOpenSheet(null);
          }}
          onChoose={(animalId) => {
            setOpenSheet(null);
            session.goTo(animalId);
          }}
        />
      )}
      {openSheet === 'turn' && (
        <TurnSheet
          onClose={() => {
            setOpenSheet(null);
          }}
          onChoose={(chosenDate, chosenTurn) => {
            setOpenSheet(null);
            router.setParams(routes.milkingOn(chosenDate, chosenTurn).params);
          }}
        />
      )}
    </>
  );
}
