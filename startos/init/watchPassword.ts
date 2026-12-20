import { setPassword } from '../actions/setPassword'
import { storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'

export const watchPassword = sdk.setupOnInit(async (effects) => {
  // Critical: without a password the proxy admits nobody, so the service is
  // held until one exists. Setting one retracts the task.
  if (!(await storeJson.read((s) => s.uiPasswordHash).const(effects))) {
    await sdk.action.createOwnTask(effects, setPassword, 'critical', {
      reason: i18n(
        'Pat has no login of its own. Set the password that protects its web interface.',
      ),
    })
  }
})
