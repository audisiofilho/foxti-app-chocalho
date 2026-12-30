// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

const fs = require('node:fs/promises');
const path = require('node:path');
const { withDangerousMod } = require('expo/config-plugins');

// O React Native já gera um "keep.xml" nesta pasta, e um cobriria o outro.
const KEEP_FILE = 'manter_chocalho.xml';

const KEEP_BELL_SOUND = `<?xml version="1.0" encoding="utf-8"?>
<resources xmlns:tools="http://schemas.android.com/tools" tools:keep="@raw/chocalho" />
`;

/**
 * O som do aviso só é citado pelo nome, no JavaScript. Sem este arquivo, a redução de recursos do
 * Android entende que ninguém o usa e o tira do instalador.
 */
module.exports = function withBellSoundKept(config) {
  return withDangerousMod(config, [
    'android',
    async (androidConfig) => {
      const rawFolder = path.join(
        androidConfig.modRequest.platformProjectRoot,
        'app/src/main/res/raw',
      );
      await fs.mkdir(rawFolder, { recursive: true });
      await fs.writeFile(path.join(rawFolder, KEEP_FILE), KEEP_BELL_SOUND);
      return androidConfig;
    },
  ]);
};
