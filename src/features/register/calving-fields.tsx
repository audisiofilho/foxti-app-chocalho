// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { View } from 'react-native';

import { EMPTY_CALF } from '@/domain/registration/event-form';
import type { CalfAnswer, EventForm } from '@/domain/registration/event-form';
import { Button } from '@/ui/components/button';
import { OptionGroup } from '@/ui/components/option-group';
import { Text } from '@/ui/components/text';
import { TextField } from '@/ui/components/text-field';
import { radius, space } from '@/ui/theme/scale';
import { themedStyles } from '@/ui/theme/theme';

interface CalvingFieldsProps {
  form: EventForm;
  onChange: (changes: Partial<EventForm>) => void;
}

export function CalvingFields({ form: { calves }, onChange }: CalvingFieldsProps) {
  const styles = useStyles();
  const isTwin = calves.length > 1;
  const changeCalf = (position: number, changes: Partial<CalfAnswer>) => {
    onChange({
      calves: calves.map((calf, index) => (index === position ? { ...calf, ...changes } : calf)),
    });
  };
  return (
    <View style={styles.calves}>
      {calves.map((calf, index) => (
        <View key={index} style={isTwin && styles.twin}>
          {isTwin && (
            <Text variant="section">{index === 0 ? 'Primeira cria' : 'Segunda cria'}</Text>
          )}
          <CalfFields
            calf={calf}
            onChange={(changes) => {
              changeCalf(index, changes);
            }}
          />
        </View>
      ))}
      <Button
        label={isTwin ? 'Foi uma cria só' : 'Foram duas crias'}
        tone="outline"
        onPress={() => {
          onChange({ calves: isTwin ? calves.slice(0, 1) : [...calves, EMPTY_CALF] });
        }}
      />
    </View>
  );
}

function CalfFields({
  calf,
  onChange,
}: {
  calf: CalfAnswer;
  onChange: (changes: Partial<CalfAnswer>) => void;
}) {
  const styles = useStyles();
  return (
    <View style={styles.fields}>
      <OptionGroup
        label="O que nasceu?"
        value={calf.sex}
        onChange={(sex) => {
          onChange({ sex });
        }}
        options={[
          { value: 'female', label: 'Fêmea', icon: 'calf' },
          { value: 'male', label: 'Macho', icon: 'male' },
        ]}
      />
      <OptionGroup
        label="Nasceu viva?"
        value={calf.isAlive}
        onChange={(isAlive) => {
          onChange({ isAlive });
        }}
        options={[
          { value: true, label: 'Sim' },
          { value: false, label: 'Não' },
        ]}
      />
      {calf.isAlive && (
        <>
          <TextField
            label="Nome da cria"
            hint="Pode deixar para depois."
            value={calf.name}
            onChangeText={(name) => {
              onChange({ name });
            }}
            autoCapitalize="words"
            maxLength={24}
          />
          <TextField
            label="Brinco"
            hint="Pode deixar para depois."
            value={calf.tag}
            onChangeText={(tag) => {
              onChange({ tag });
            }}
            inputMode="numeric"
            maxLength={6}
          />
        </>
      )}
    </View>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  calves: { gap: space.l },
  twin: {
    gap: space.m,
    padding: space.l,
    borderRadius: radius.large,
    borderWidth: 1,
    borderColor: colors.line,
  },
  fields: { gap: space.l },
}));
