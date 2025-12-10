import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import PondingSimulation from './ponding-simulation.vue'

export default withInstall(PondingSimulation, 'cesium')

export * from './types'
export * from './use-ponding-simulation'
export type { PondingSimulationInstance } from './instance'
