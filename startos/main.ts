import { storeJson } from './fileModels/store.json'
import { i18n } from './i18n'
import { sdk } from './sdk'
import {
  caddyfile,
  caddyfilePath,
  patDataMountpoint,
  patHome,
  patPort,
  patUid,
  uiPort,
} from './utils'

export const main = sdk.setupMain(async ({ effects }) => {
  console.info(i18n('Starting Pat!'))

  // Read reactively: Set Password restarts the service with the new hash.
  const passwordHash = await storeJson
    .read((s) => s.uiPasswordHash)
    .const(effects)

  const patMounts = sdk.Mounts.of().mountVolume({
    volume: sdk.volumes.main,
    subpath: null,
    mountpoint: patDataMountpoint,
    readonly: false,
  })

  const patSub = sdk.SubContainer.of(
    effects,
    { imageId: 'pat' },
    patMounts,
    'pat-sub',
  )
  // Caddy's image also carries the shell tools Pat's image lacks, so the
  // ownership fix runs in it with the main volume mounted at Pat's path.
  const caddySub = sdk.SubContainer.of(
    effects,
    { imageId: 'caddy' },
    patMounts,
    'caddy-sub',
  )
  await caddySub.writeFile(caddyfilePath, caddyfile(passwordHash))

  return sdk.Daemons.of(effects)
    .addOneshot('chown', {
      subcontainer: caddySub,
      exec: {
        // A fresh or restored volume is owned by root; Pat runs as nobody.
        command: ['chown', '-R', `${patUid}:${patUid}`, patDataMountpoint],
        user: 'root',
      },
      requires: [],
    })
    .addDaemon('pat', {
      subcontainer: patSub,
      exec: {
        // --addr beats both PAT_HTTPADDR and http_addr in config.json, so Pat
        // stays on loopback whatever its settings page says.
        command: ['/bin/pat', 'http', '--addr', `127.0.0.1:${patPort}`],
        env: {
          XDG_CONFIG_HOME: patHome,
          XDG_DATA_HOME: patHome,
          XDG_STATE_HOME: patHome,
        },
      },
      ready: {
        display: i18n('Pat'),
        gracePeriod: 30_000,
        fn: () =>
          sdk.healthCheck.checkPortListening(effects, patPort, {
            successMessage: i18n('Pat is running'),
            errorMessage: i18n('Pat is not running'),
          }),
      },
      requires: ['chown'],
    })
    .addDaemon('proxy', {
      subcontainer: caddySub,
      exec: {
        command: [
          'caddy',
          'run',
          '--config',
          caddyfilePath,
          '--adapter',
          'caddyfile',
        ],
        user: 'nobody',
        // Caddy keeps nothing worth persisting here (no certificates, no
        // autosaved config), so its state lives in /tmp.
        env: {
          XDG_CONFIG_HOME: '/tmp/caddy-config',
          XDG_DATA_HOME: '/tmp/caddy-data',
        },
      },
      ready: {
        display: i18n('Web Interface'),
        fn: () =>
          sdk.healthCheck.checkPortListening(effects, uiPort, {
            successMessage: i18n('The web interface is ready'),
            errorMessage: i18n('The web interface is not ready'),
          }),
      },
      requires: ['pat'],
    })
})
