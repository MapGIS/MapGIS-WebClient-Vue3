import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import CommandCard from './command-card.vue'

export default withInstall(CommandCard)

export * from './types'
export * from './use-command-card'
export type { CommandCardInstance } from './instance'
