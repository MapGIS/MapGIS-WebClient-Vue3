import { withInstall } from '@mapgis/client-vue-ui-utils'
import ParticleSystem from './particle-system.vue'

export default withInstall(ParticleSystem, 'cesium')

export * from './types'
export * from './use-particle-system'
export type { ParticleSystemInstance } from './instance'
