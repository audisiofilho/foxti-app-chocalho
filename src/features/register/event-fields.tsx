// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { HerdEventType } from '@/domain/herd/herd-event';
import type { EventForm } from '@/domain/registration/event-form';
import { countOf } from '@/texts/quantities';
import { OptionGroup } from '@/ui/components/option-group';
import { Stepper } from '@/ui/components/stepper';
import { TextField } from '@/ui/components/text-field';

import { CalvingFields } from './calving-fields';
import { PriceField } from './price-field';
import { WithdrawalField } from './withdrawal-field';

interface EventFieldsProps {
  type: HerdEventType;
  form: EventForm;
  onChange: (changes: Partial<EventForm>) => void;
  needsGestationEstimate: boolean;
  isCorrection: boolean;
}

/** Só as perguntas daquele acontecimento. */
export function EventFields({
  type,
  form,
  onChange,
  needsGestationEstimate,
  isCorrection,
}: EventFieldsProps) {
  switch (type) {
    case 'heat':
      return (
        <OptionGroup
          label="Quando você viu?"
          value={form.period}
          onChange={(period) => {
            onChange({ period });
          }}
          options={[
            { value: 'morning', label: 'De manhã', icon: 'sun' },
            { value: 'afternoon', label: 'De tarde', icon: 'moon' },
          ]}
        />
      );
    case 'insemination':
    case 'mating':
      return (
        <TextField
          label={type === 'mating' ? 'Qual touro?' : 'Qual sêmen?'}
          hint="Pode deixar em branco."
          value={form.sire}
          onChangeText={(sire) => {
            onChange({ sire });
          }}
          maxLength={60}
        />
      );
    case 'pregnancyCheck':
      return (
        <>
          <OptionGroup
            label="O que deu?"
            value={form.checkResult}
            onChange={(checkResult) => {
              onChange({ checkResult });
            }}
            options={[
              { value: 'pregnant', label: 'Prenhe', icon: 'pregnant' },
              { value: 'empty', label: 'Vazia', icon: 'cow' },
            ]}
          />
          {form.checkResult === 'pregnant' && needsGestationEstimate && (
            <Stepper
              label="De quantos meses?"
              hint="Ninguém anotou a cobertura. Pergunte a quem fez o toque."
              value={form.gestationMonths}
              onChange={(gestationMonths) => {
                onChange({ gestationMonths });
              }}
              minimum={1}
              maximum={9}
              format={(months) => countOf(months, 'mês', 'meses')}
            />
          )}
        </>
      );
    case 'calving':
      return isCorrection ? null : <CalvingFields form={form} onChange={onChange} />;
    case 'vaccination':
      return (
        <>
          <OptionGroup
            label="Qual vacina?"
            value={form.vaccine}
            onChange={(vaccine) => {
              onChange({ vaccine });
            }}
            options={[
              { value: 'brucellosis', label: 'Brucelose' },
              { value: 'other', label: 'Outra' },
            ]}
          />
          {form.vaccine === 'other' && (
            <>
              <TextField
                label="Nome da vacina"
                value={form.vaccineName}
                onChangeText={(vaccineName) => {
                  onChange({ vaccineName });
                }}
                placeholder="Raiva"
                maxLength={40}
              />
              <OptionGroup
                label="Precisa repetir?"
                value={form.nextDoseInDays}
                onChange={(nextDoseInDays) => {
                  onChange({ nextDoseInDays });
                }}
                options={[
                  { value: 0, label: 'Não' },
                  { value: 30, label: 'Em 1 mês' },
                  { value: 180, label: 'Em 6 meses' },
                  { value: 365, label: 'Em 1 ano' },
                ]}
              />
            </>
          )}
        </>
      );
    case 'treatment':
      return (
        <>
          <WithdrawalField
            value={form.withdrawalDays}
            onChange={(withdrawalDays) => {
              onChange({ withdrawalDays });
            }}
          />
          <TextField
            label="Qual remédio?"
            hint="Pode deixar em branco. Remédio e dose, só com o veterinário."
            value={form.medicine}
            onChangeText={(medicine) => {
              onChange({ medicine });
            }}
            maxLength={60}
          />
        </>
      );
    case 'sale':
      return (
        <PriceField
          label="Por quanto?"
          value={form.priceInCents}
          onChange={(priceInCents) => {
            onChange({ priceInCents });
          }}
        />
      );
    case 'death':
      return (
        <TextField
          label="De quê?"
          hint="Pode deixar em branco."
          value={form.cause}
          onChangeText={(cause) => {
            onChange({ cause });
          }}
          maxLength={80}
        />
      );
    case 'dryOff':
    case 'weaning':
      return null;
  }
}
