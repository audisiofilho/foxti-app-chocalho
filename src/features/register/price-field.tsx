// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';

import { parseMoney, writeMoney } from '@/texts/money-entry';
import { TextField } from '@/ui/components/text-field';

interface PriceFieldProps {
  label: string;
  hint?: string;
  value: number | null;
  onChange: (cents: number | null) => void;
}

export function PriceField({
  label,
  hint = 'Pode deixar em branco.',
  value,
  onChange,
}: PriceFieldProps) {
  const [text, setText] = useState(value === null ? '' : writeMoney(value));
  const isWrong = text !== '' && parseMoney(text) === null;
  return (
    <TextField
      label={label}
      hint={hint}
      error={isWrong ? 'Escreva só o valor, como 2.500 ou 2,35.' : null}
      value={text}
      onChangeText={(typed) => {
        setText(typed);
        onChange(parseMoney(typed));
      }}
      placeholder="0,00"
      inputMode="decimal"
      maxLength={12}
    />
  );
}
