import { storeJson } from '../fileModels/store.json'
import { sdk } from '../sdk'

// Writes store.json at install, so the package always has one to read.
export const seedStore = sdk.setupOnInit(async (effects, kind) => {
  if (kind !== 'install') return
  await storeJson.merge(effects, {})
})
