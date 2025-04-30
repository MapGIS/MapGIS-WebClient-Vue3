import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const scenePathRoamingProps = {
  /**
   * @description 工具栏命令列表，形如[{id,label,icon,action}]，
   * 存在内置import、export命令ID，对于外部命令需要传入完整属性，对内置命令只需要传入ID，action为函数
   */
  commands: {
    type: Array,
    default: () => [{ id: 'import' }, { id: 'export' }]
  },
  /**
   * @description 漫游路径列表
   */
  paths: {
    type: Array,
    default: () => []
  },
  /**
   * @description 漫游模型列表
   */
  models: {
    type: Array,
    default: () => []
  }
}

export const scenePathRoamingEmits = {}

export type ScenePathRoamingProps = ExtractPropTypes<typeof scenePathRoamingProps>
export type ScenePathRoamingEmits = typeof scenePathRoamingEmits
