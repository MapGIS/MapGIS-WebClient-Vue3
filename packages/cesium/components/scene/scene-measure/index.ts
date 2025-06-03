import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import SceneMeasure from './scene-measure.vue'

export default withInstall(SceneMeasure, 'cesium')

export * from './types'
export * from './use-scene-measure'
export type { SceneMeasureInstance } from './instance'
