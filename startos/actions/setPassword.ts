import { utils } from '@start9labs/start-sdk'
import { storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { uiUsername } from '../utils'

export const setPassword = sdk.Action.withoutInput(
  'set-password',

  async ({ effects }) => {
    const alreadySet = !!(await storeJson
      .read((s) => s.uiPasswordHash)
      .const(effects))
    return {
      name: alreadySet ? i18n('Reset Password') : i18n('Set Password'),
      description: i18n(
        'Generate the password your browser asks for when you open Pat. The username is always "admin". Running this again replaces the existing password.',
      ),
      warning: alreadySet
        ? i18n(
            'The current password stops working as soon as this runs, and Pat restarts.',
          )
        : null,
      allowedStatuses: 'any',
      group: null,
      visibility: 'enabled',
    }
  },

  async ({ effects }) => {
    const password = utils.getDefaultString({ charset: 'a-z,A-Z,0-9', len: 32 })

    // Hashed by Caddy itself, the program that checks it. The password goes in
    // on stdin, never on a command line.
    const { stdout } = await sdk.SubContainer.withTemp(
      effects,
      { imageId: 'caddy' },
      null,
      'hash-password',
      (sub) =>
        sub.execFail(['caddy', 'hash-password', '--algorithm', 'bcrypt'], {
          input: password,
          user: 'nobody',
          env: { XDG_CONFIG_HOME: '/tmp', XDG_DATA_HOME: '/tmp' },
        }),
    )
    const hash = stdout.toString().trim()
    if (!hash.startsWith('$2')) {
      throw new Error(i18n('Could not hash the new password.'))
    }
    await storeJson.merge(effects, { uiPasswordHash: hash })

    return {
      version: '1',
      title: i18n('Password Set'),
      message: i18n(
        'Your browser asks for these the next time you open Pat. Save the password now. It is not shown again.',
      ),
      result: {
        type: 'group',
        value: [
          {
            type: 'single',
            name: i18n('Username'),
            description: null,
            value: uiUsername,
            masked: false,
            copyable: true,
            qr: false,
            launchable: false,
          },
          {
            type: 'single',
            name: i18n('Password'),
            description: null,
            value: password,
            masked: true,
            copyable: true,
            qr: false,
            launchable: false,
          },
        ],
      },
    }
  },
)
