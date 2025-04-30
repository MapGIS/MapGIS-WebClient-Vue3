import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import ParticleSystem from './particle-system.vue'

export default withInstall(ParticleSystem, 'cesium')

export * from './types'
export * from './use-particle-system'
export type { ParticleSystemInstance } from './instance'
