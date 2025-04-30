import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import SceneSetting from './scene-setting.vue'

export default withInstall(SceneSetting, 'cesium')

export * from './types'
export * from './use-scene-setting'
export type { SceneSettingInstance } from './instance'
