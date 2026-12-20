import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

const shape = z.looseObject({
  // bcrypt hash of the password proxy's password (Set Password). The password
  // itself is never stored.
  uiPasswordHash: z.string().optional().catch(undefined),
})

// On its own volume, which no subcontainer mounts, so Pat cannot read or
// change the proxy's credential.
export const storeJson = FileHelper.json(
  { base: sdk.volumes.startos, subpath: 'store.json' },
  shape,
)
