// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import {
  launchCameraAsync,
  launchImageLibraryAsync,
  requestCameraPermissionsAsync,
} from 'expo-image-picker';
import type { ImagePickerOptions } from 'expo-image-picker';

const PHOTO_SIZE = 480;
const PHOTO_QUALITY = 0.65;

const OPTIONS: ImagePickerOptions = {
  mediaTypes: ['images'],
  allowsEditing: true,
  aspect: [1, 1],
  quality: 1,
};

export class CameraDeniedError extends Error {
  constructor() {
    super('A câmera não foi liberada.');
    this.name = 'CameraDeniedError';
  }
}

/** A foto escolhida, pequena e em texto, para ir junto na cópia de segurança. Nulo se desistiu. */
export async function pickPhoto(source: 'camera' | 'gallery'): Promise<string | null> {
  if (source === 'camera') {
    const { granted } = await requestCameraPermissionsAsync();
    if (!granted) throw new CameraDeniedError();
  }
  const result =
    source === 'camera' ? await launchCameraAsync(OPTIONS) : await launchImageLibraryAsync(OPTIONS);
  const [photo] = result.assets ?? [];
  return photo ? shrink(photo.uri) : null;
}

async function shrink(uri: string): Promise<string> {
  const image = await ImageManipulator.manipulate(uri).resize({ width: PHOTO_SIZE }).renderAsync();
  const { base64 } = await image.saveAsync({
    base64: true,
    compress: PHOTO_QUALITY,
    format: SaveFormat.JPEG,
  });
  return `data:image/jpeg;base64,${base64}`;
}
