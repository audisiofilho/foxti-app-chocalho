// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { addMonths } from '@/domain/civil-date';
import type { CivilDate } from '@/domain/civil-date';
import type { StartingPoint } from '@/domain/registration/starting-point';
import { useHerdBook } from '@/herd-book/herd-book';
import { countOf } from '@/texts/quantities';
import { OptionGroup } from '@/ui/components/option-group';
import { Stepper } from '@/ui/components/stepper';

type Kind = 'milking' | 'dry' | 'neverCalved';

interface Situation {
  kind: Kind;
  monthsSinceCalving: number;
  isPregnant: boolean;
  monthsToCalving: number;
  today: CivilDate;
}

const LONGEST_MONTHS_SINCE_CALVING = 24;
const LONGEST_MONTHS_TO_CALVING = 9;

export function emptySituation(today: CivilDate): Situation {
  return { kind: 'milking', monthsSinceCalving: 3, isPregnant: false, monthsToCalving: 5, today };
}

/** O produtor lembra de "faz três meses". O dia certo ele corrige depois, na ficha. */
export function startingPointOf(situation: Situation): StartingPoint {
  const { isPregnant, kind, monthsSinceCalving, monthsToCalving, today } = situation;
  const expectedCalvingOn = isPregnant ? addMonths(today, monthsToCalving) : null;
  if (kind === 'neverCalved') return { kind, expectedCalvingOn };
  return { kind, lastCalvingOn: addMonths(today, -monthsSinceCalving), expectedCalvingOn };
}

interface SituationFieldsProps {
  value: Situation;
  onChange: (situation: Situation) => void;
}

/** Vaca que já existia entra com o parto e a prenhez dela, e os avisos já saem certos. */
export function SituationFields({ value, onChange }: SituationFieldsProps) {
  const { today } = useHerdBook();
  const change = (changes: Partial<Situation>) => {
    onChange({ ...value, ...changes, today });
  };
  return (
    <>
      <OptionGroup
        label="Como ela está hoje?"
        value={value.kind}
        onChange={(kind) => {
          change({ kind });
        }}
        options={[
          { value: 'milking', label: 'Dando leite', icon: 'milk' },
          { value: 'dry', label: 'Seca', icon: 'dryOff' },
          { value: 'neverCalved', label: 'Nunca pariu', icon: 'heifer' },
        ]}
      />
      {value.kind !== 'neverCalved' && (
        <Stepper
          label="Pariu faz quanto tempo?"
          hint="Mais ou menos. Dá para acertar depois."
          value={value.monthsSinceCalving}
          onChange={(monthsSinceCalving) => {
            change({ monthsSinceCalving });
          }}
          minimum={0}
          maximum={LONGEST_MONTHS_SINCE_CALVING}
          format={(months) => (months === 0 ? 'este mês' : countOf(months, 'mês', 'meses'))}
        />
      )}
      <OptionGroup
        label="Está prenhe?"
        value={value.isPregnant}
        onChange={(isPregnant) => {
          change({ isPregnant });
        }}
        options={[
          { value: false, label: 'Não, ou não sei' },
          { value: true, label: 'Está prenhe' },
        ]}
      />
      {value.isPregnant && (
        <Stepper
          label="Falta quanto para parir?"
          value={value.monthsToCalving}
          onChange={(monthsToCalving) => {
            change({ monthsToCalving });
          }}
          minimum={0}
          maximum={LONGEST_MONTHS_TO_CALVING}
          format={(months) => (months === 0 ? 'dias' : countOf(months, 'mês', 'meses'))}
        />
      )}
    </>
  );
}
