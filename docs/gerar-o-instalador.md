# Gerar o instalador do Android no Windows

O instalador pronto fica nas
[versões do repositório](https://github.com/audisiofilho/foxti-app-chocalho/releases/latest). Este guia é
para gerar outro depois de mudar o código. A primeira vez demora, porque baixa e compila tudo.

## O que instalar

1. [Node 22.13 ou mais novo](https://nodejs.org).
2. [Android Studio](https://developer.android.com/studio), que já traz o Java. Na tela inicial, abra
   **More Actions > SDK Manager** e marque:
   - em **SDK Platforms**: Android 37.0;
   - em **SDK Tools** (com **Show Package Details** ligado): Build-Tools 37.0.0, NDK 27.1.12297006 e
     CMake 3.30.5.
3. As variáveis de ambiente, no PowerShell. Feche e abra o terminal depois:

```powershell
setx ANDROID_HOME "$env:LOCALAPPDATA\Android\Sdk"
setx JAVA_HOME "C:\Program Files\Android\Android Studio\jbr"
```

Deixe o projeto em uma pasta de nome curto, como `C:\dev\foxti-app-chocalho`. O Windows tem limite de
tamanho no caminho dos arquivos, e a compilação cria pastas fundas.

## Gerar

```powershell
npm ci
npx expo prebuild --platform android --clean
cd android
.\gradlew assembleRelease
```

A pasta `android` é gerada pelo `prebuild` e não entra no repositório. Mudança de ícone, permissão ou
nome se faz no `app.json`, nunca dentro dela.

O arquivo sai em `android\app\build\outputs\apk\release\app-release.apk`, assinado com uma chave de teste.

## Assinar

O Android só atualiza um aplicativo se a versão nova tiver a **mesma chave** da instalada. A chave do
Chocalho não está no repositório: guarde o arquivo e a senha em dois lugares seguros. Sem ela, quem já
instalou precisa desinstalar antes de atualizar, e perde o caderno se não tiver a cópia de segurança.

```powershell
$tools = "$env:ANDROID_HOME\build-tools\37.0.0"
& "$tools\apksigner.bat" sign --ks C:\chaves\chocalho.keystore --out Chocalho-1.0.1.apk app\build\outputs\apk\release\app-release.apk
& "$tools\apksigner.bat" verify --print-certs Chocalho-1.0.1.apk
```

Para um cliente, crie uma chave só dele e troque `android.package` no `app.json`:

```powershell
& "$env:JAVA_HOME\bin\keytool" -genkeypair -storetype PKCS12 -keystore C:\chaves\cliente.keystore -alias cliente -keyalg RSA -keysize 4096 -validity 10950
```

## Versão nova

Aumente `version` (o que a pessoa vê) e `android.versionCode` (um número a mais a cada versão) no
`app.json` antes de gerar.

## Conferir as permissões

O Chocalho não pede internet. Confira se continua assim depois de instalar uma biblioteca:

```powershell
& "$tools\aapt2.exe" dump permissions Chocalho-1.0.1.apk
```

O que não deve estar lá é retirado em `android.blockedPermissions`, no `app.json`.

## Para publicar na Play Store

- A loja pede `.aab` em vez de `.apk`: use `.\gradlew bundleRelease`.
- `USE_EXACT_ALARM`, que faz o chocalho tocar na hora certa sem perguntar, só é aceito pela loja em
  aplicativo de alarme ou agenda. Tire essa permissão do `app.json` e deixe `SCHEDULE_EXACT_ALARM`: no
  Android 14 ou mais novo, a pessoa libera nos ajustes ou o aviso pode atrasar alguns minutos.
