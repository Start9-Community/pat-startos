import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.1.0:0',
  releaseNotes: {
    en_US:
      'Initial release for StartOS. [Pat 1.1.0 release notes](https://github.com/la5nta/pat/releases/tag/v1.1.0)',
    es_ES:
      'Versión inicial para StartOS. [Notas de la versión 1.1.0 de Pat](https://github.com/la5nta/pat/releases/tag/v1.1.0)',
    de_DE:
      'Erstveröffentlichung für StartOS. [Versionshinweise zu Pat 1.1.0](https://github.com/la5nta/pat/releases/tag/v1.1.0)',
    pl_PL:
      'Pierwsze wydanie dla StartOS. [Informacje o wydaniu Pat 1.1.0](https://github.com/la5nta/pat/releases/tag/v1.1.0)',
    fr_FR:
      'Version initiale pour StartOS. [Notes de version de Pat 1.1.0](https://github.com/la5nta/pat/releases/tag/v1.1.0)',
  },
  migrations: {
    up: async () => {},
    down: IMPOSSIBLE,
  },
})
