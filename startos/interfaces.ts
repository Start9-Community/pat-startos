import { i18n } from './i18n'
import { sdk } from './sdk'
import { p2pPort, uiPort } from './utils'

export const setInterfaces = sdk.setupInterfaces(async ({ effects }) => {
  // The password proxy (Caddy) asks for the password, not the StartOS proxy:
  // Pat holds the Winlink password and sends mail under the user's callsign,
  // so it must also be closed to other services on the server, which reach the
  // container directly.
  const uiOrigin = await sdk.MultiHost.of(effects, 'ui').bindPort(uiPort, {
    protocol: 'http',
  })
  const ui = sdk.createInterface(effects, {
    name: i18n('Web Interface'),
    id: 'ui',
    description: i18n(
      'Read and write Winlink mail. Your browser asks for the username and password from the Set Password action.',
    ),
    type: 'ui',
    masked: false,
    schemeOverride: null,
    // Left null: the SDK would fold it into the address as admin@<host>, and
    // Chromium refuses userinfo in a top-level navigation. The browser still
    // prompts for it.
    username: null,
    path: '',
    query: {},
  })
  const uiReceipt = await uiOrigin.export([ui])

  // Winlink's telnet P2P protocol is plaintext by design (amateur radio
  // traffic may not be encrypted) and authenticates with a challenge-response
  // login, so it is published as a plain port.
  const p2pOrigin = await sdk.MultiHost.of(effects, 'p2p').bindPort(p2pPort, {
    protocol: null,
    addSsl: null,
    preferredExternalPort: p2pPort,
    secure: { ssl: false },
  })
  const p2p = sdk.createInterface(effects, {
    name: i18n('Telnet P2P'),
    id: 'p2p',
    description: i18n(
      'Where other Winlink stations connect to exchange mail directly with you over the internet. Pat answers only while telnet listening is turned on in its settings.',
    ),
    type: 'p2p',
    masked: false,
    schemeOverride: null,
    username: null,
    path: '',
    query: {},
  })
  const p2pReceipt = await p2pOrigin.export([p2p])

  return [uiReceipt, p2pReceipt]
})
