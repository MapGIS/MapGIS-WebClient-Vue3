import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const sceneViewpointManagerProps = {
  /**
   * @description 视点组命令列表，形如[{id,label,icon,action}]，
   * 存在内置flyTo、edit、delete命令ID，对于外部命令需要传入完整属性，对内置命令只需要传入ID，action为函数，参数形如({})
   */
  groupCommands: {
    type: Array,
    default: () => [{ id: 'flyTo' }, { id: 'edit' }, { id: 'delete' }]
  },
  /**
   * @description 视点命令列表，形如[{id,label,icon,action}]，
   * 存在内置flyTo、edit、delete命令ID，对于外部命令需要传入完整属性，对内置命令只需要传入ID，action为函数，参数形如(viewpoint)
   */
  commands: {
    type: Array,
    default: () => [{ id: 'flyTo' }, { id: 'edit' }, { id: 'delete' }]
  },
  /**
   * @description 视点列表
   */
  viewpoints: {
    type: Array,
    default: () => []
  }
}

export const sceneViewpointManagerEmits = {}

export type SceneViewpointManagerProps = ExtractPropTypes<typeof sceneViewpointManagerProps>
export type SceneViewpointManagerEmits = typeof sceneViewpointManagerEmits
