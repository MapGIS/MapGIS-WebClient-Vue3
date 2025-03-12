import { withInstall } from '@mapgis/client-vue-ui-utils'
import CommandCard from './command-card.vue'

export default withInstall(CommandCard)

export * from './types'
export * from './use-command-card'
export type { CommandCardInstance } from './instance'
