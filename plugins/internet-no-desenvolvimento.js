// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

const { withDangerousMod } = require('expo/config-plugins');
const { readFile, writeFile } = require('node:fs/promises');
const { join } = require('node:path');

const INTERNET = '<uses-permission android:name="android.permission.INTERNET"/>';

/**
 * O instalador não pede internet. Mas "expo run:android" baixa o código do computador pela rede, então
 * a permissão volta só na versão de desenvolvimento.
 */
module.exports = function withInternetInDevelopment(config) {
  return withDangerousMod(config, [
    'android',
    async (modConfig) => {
      const { platformProjectRoot } = modConfig.modRequest;
      const path = join(platformProjectRoot, 'app', 'src', 'debug', 'AndroidManifest.xml');
      const manifest = await readFile(path, 'utf8');
      if (!manifest.includes(INTERNET)) {
        await writeFile(path, manifest.replace(/<application/, `${INTERNET}\n\n    <application`));
      }
      return modConfig;
    },
  ]);
};
