import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes, PropType } from 'vue'

export interface ViewpointCommand {
  id: string
  label?: string
  icon?: string
  action?: Function
}

export interface ViewpointGroup {
  id: string
  viewGroupName: string
  viewGroupItems: Viewpoint[]
}

export interface Viewpoint {
  id: string
  name: string
  image: string
  duration: number
  destination: {
    x: number
    y: number
    z: number
  }
  orientation: {
    heading: number
    pitch: number
    roll: number
  }
}

export const sceneViewpointManagerProps = {
  /**
   * @description 视点命令列表，形如[{id,label,icon,action}]，
   * 存在内置flyTo、edit、delete命令ID，对于外部命令需要传入完整属性，对内置命令只需要传入ID，action为函数，参数形如(viewpoint)
   */
  commands: {
    type: Array as PropType<ViewpointCommand[]>,
    default: () => [{ id: 'flyTo' }, { id: 'edit' }, { id: 'delete' }]
  },
  /**
   * @description 视点列表
   */
  viewpoints: {
    type: Array as PropType<ViewpointGroup[]>,
    default: () => []
  }
}

export const sceneViewpointManagerEmits = {}

export type SceneViewpointManagerProps = ExtractPropTypes<typeof sceneViewpointManagerProps>
export type SceneViewpointManagerEmits = typeof sceneViewpointManagerEmits
