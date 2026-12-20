export const DEFAULT_LANG = 'en_US'

const dict = {
  // main.ts
  'Starting Pat!': 0,
  'Web Interface': 1,
  'The web interface is ready': 2,
  'The web interface is not ready': 3,
  Pat: 4,
  'Pat is running': 5,
  'Pat is not running': 6,

  // interfaces.ts
  'Read and write Winlink mail. Your browser asks for the username and password from the Set Password action.': 7,
  'Telnet P2P': 8,
  'Where other Winlink stations connect to exchange mail directly with you over the internet. Pat answers only while telnet listening is turned on in its settings.': 9,

  // actions/setPassword.ts
  'Set Password': 10,
  'Reset Password': 11,
  'Generate the password your browser asks for when you open Pat. The username is always "admin". Running this again replaces the existing password.': 12,
  'The current password stops working as soon as this runs, and Pat restarts.': 13,
  'Could not hash the new password.': 14,
  'Password Set': 15,
  'Your browser asks for these the next time you open Pat. Save the password now. It is not shown again.': 16,
  Username: 17,
  Password: 18,

  // init/watchPassword.ts
  'Pat has no login of its own. Set the password that protects its web interface.': 19,
} as const

/**
 * Plumbing. DO NOT EDIT.
 */
export type I18nKey = keyof typeof dict
export type LangDict = Record<(typeof dict)[I18nKey], string>
export default dict
