import { withInstall } from '@mapgis/client-vue-ui-utils'
import Profile from './profile.vue'

export default withInstall(Profile)

export * from './types'
export * from './use-profile'
export type { ProfileInstance } from './instance'
