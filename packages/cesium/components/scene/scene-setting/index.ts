import { withInstall } from '@mapgis/client-vue-ui-utils'
import SceneSetting from './scene-setting.vue'

export default withInstall(SceneSetting)

export * from './types'
export * from './use-scene-setting'
export type { SceneSettingInstance } from './instance'
