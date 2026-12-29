// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { suggestPlausible } from '@/domain/milk/liters-entry';
import { litersText } from '@/texts/quantities';
import { Button } from '@/ui/components/button';
import { Text } from '@/ui/components/text';
import { Sheet } from '@/ui/overlay/sheet';

interface ImplausibleSheetProps {
  deciliters: number;
  onConfirm: (deciliters: number) => void;
  onClose: () => void;
}

/** 75 no lugar de 7,5 estraga a conta do mês. Um toque conserta. */
export function ImplausibleSheet({ deciliters, onConfirm, onClose }: ImplausibleSheetProps) {
  const suggestion = suggestPlausible(deciliters);
  return (
    <Sheet title={`${litersText(deciliters)}?`} onClose={onClose}>
      <Text>É muito leite para uma vaca em uma ordenha só. Faltou a vírgula?</Text>
      {suggestion !== null && (
        <Button
          label={`São ${litersText(suggestion)}`}
          size="corral"
          onPress={() => {
            onConfirm(suggestion);
          }}
        />
      )}
      <Button
        label={`São ${litersText(deciliters)} mesmo`}
        tone="outline"
        size="corral"
        onPress={() => {
          onConfirm(deciliters);
        }}
      />
    </Sheet>
  );
}
