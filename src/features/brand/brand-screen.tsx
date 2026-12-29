// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';
import { View } from 'react-native';

import { fitToFrame } from '@/domain/farm-brand/farm-brand';
import type { FarmBrand } from '@/domain/farm-brand/farm-brand';
import { notebookKeeper, useHerdBook } from '@/herd-book/herd-book';
import { Button } from '@/ui/components/button';
import { Screen, useGoBack } from '@/ui/components/screen';
import { Text } from '@/ui/components/text';
import { FarmBrandMark } from '@/ui/ferro/farm-brand-mark';
import { useNotice } from '@/ui/overlay/notice';
import { Hide } from '@/ui/portrait/animal-portrait';
import { radius, space } from '@/ui/theme/scale';
import { themedStyles } from '@/ui/theme/theme';

import { BrandCanvas } from './brand-canvas';

const BURN_MARK = '#1C120D';
const PREVIEW_HIDE = { id: 'couro-do-ferro', breed: 'jersey' } as const;
const PREVIEW_FRAME = { width: 220, height: 80 };

/** O ferro do produtor assina o alto do aplicativo, o couro das vacas e os relatórios. */
export function BrandScreen() {
  const styles = useStyles();
  const close = useGoBack();
  const showNotice = useNotice();
  const { settings } = useHerdBook().notebook;
  const [brand, setBrand] = useState<FarmBrand>(settings.brand);
  const isEmpty = brand.length === 0;
  const save = () => {
    const undo = notebookKeeper.save({ settings: { ...settings, brand: fitToFrame(brand) } });
    showNotice({
      text: isEmpty ? 'O chocalho volta a assinar.' : 'Ferro guardado. Agora ele assina tudo.',
      onUndo: () => {
        notebookKeeper.save(undo);
      },
    });
    close();
  };
  return (
    <Screen
      title="O ferro da fazenda"
      footer={<Button label="Usar este ferro" size="corral" onPress={save} />}
    >
      <View style={styles.fields}>
        <Text>Desenhe com o dedo a marca do seu gado. Cada vez que o dedo sai é um traço.</Text>
        <BrandCanvas
          brand={brand}
          onStroke={(stroke) => {
            setBrand((current) => [...current, stroke]);
          }}
        />
        <View style={styles.buttons}>
          <Button
            label="Desfazer"
            icon="undo"
            tone="outline"
            isDisabled={isEmpty}
            style={styles.button}
            onPress={() => {
              setBrand((current) => current.slice(0, -1));
            }}
          />
          <Button
            label="Limpar"
            tone="outline"
            isDisabled={isEmpty}
            style={styles.button}
            onPress={() => {
              setBrand([]);
            }}
          />
        </View>
        <View>
          <Text variant="section" headingLevel={2} style={styles.previewTitle}>
            Como fica no couro
          </Text>
          <View style={styles.preview}>
            <View style={styles.hide}>
              <Hide animal={PREVIEW_HIDE} {...PREVIEW_FRAME} />
            </View>
            <View style={styles.burn}>
              <FarmBrandMark brand={fitToFrame(brand)} size={92} color={BURN_MARK} />
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
}

const useStyles = themedStyles(() => ({
  fields: { gap: space.l },
  buttons: { flexDirection: 'row', gap: space.s },
  button: { flex: 1 },
  previewTitle: { marginTop: space.m, marginBottom: space.s },
  preview: {
    height: 128,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.large,
    overflow: 'hidden',
  },
  hide: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  burn: { opacity: 0.82, transform: [{ rotate: '-7deg' }] },
}));
