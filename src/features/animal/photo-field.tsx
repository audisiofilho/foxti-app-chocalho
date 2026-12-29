// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { CameraDeniedError, pickPhoto } from '@/platform/pick-photo';
import { Button } from '@/ui/components/button';
import { Text } from '@/ui/components/text';
import { radius, space } from '@/ui/theme/scale';

const PREVIEW_SIZE = 132;

interface PhotoFieldProps {
  value: string | null;
  onChange: (photo: string | null) => void;
}

export function PhotoField({ value, onChange }: PhotoFieldProps) {
  const [problem, setProblem] = useState<string | null>(null);
  const pick = async (source: 'camera' | 'gallery') => {
    setProblem(null);
    try {
      const photo = await pickPhoto(source);
      if (photo !== null) onChange(photo);
    } catch (error) {
      setProblem(
        error instanceof CameraDeniedError
          ? 'A câmera não foi liberada. Libere nos ajustes do celular ou use a galeria.'
          : 'Essa foto não abriu. Tente outra.',
      );
    }
  };
  return (
    <View style={styles.field}>
      <Text variant="strong">Foto</Text>
      {value !== null && (
        <Image source={{ uri: value }} style={styles.preview} alt="Foto escolhida" />
      )}
      <View style={styles.buttons}>
        <Button
          label="Tirar foto"
          icon="camera"
          tone="outline"
          onPress={() => void pick('camera')}
          style={styles.button}
        />
        <Button
          label="Da galeria"
          tone="outline"
          onPress={() => void pick('gallery')}
          style={styles.button}
        />
      </View>
      {value !== null && (
        <Button
          label="Tirar a foto do cadastro"
          tone="quiet"
          onPress={() => {
            onChange(null);
          }}
        />
      )}
      {problem && (
        <Text variant="caption" tone="danger" role="alert">
          {problem}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: space.s },
  preview: { width: PREVIEW_SIZE, height: PREVIEW_SIZE, borderRadius: radius.large },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  button: { flexGrow: 1 },
});
