import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes, PropType } from 'vue'

export interface PathRoamingCommand {
  id: string
  label: string
  icon: string
  action: Function
}

export interface PathRoamingPath {
  id: string
  baseInfo: {
    name: string
    coordinates: Array<any>
  }
  params: {
    speed: number
    elevationType: string
    exHeight: number
    heading: number
    pitch: number
    range: number
    animationType: number
    interpolationAlgorithm: string
    isLoop: boolean
    showPath: boolean
    showInfo: boolean
    modelUrl: string
    modelScale: number
    modelHeading: number
    modelPitch: number
    modelRoll: number
    modelOffset: {
      offsetX: number
      offsetY: number
      offsetZ: number
    }
    firstPersonCameraFocusOffset: {
      offsetX: number
      offsetY: number
      offsetZ: number
    }
  }
}

export interface PathRoamingModel {
  label: string
  value: string
  firstPersonCameraFocusOffset?: {
    offsetX: number
    offsetY: number
    offsetZ: number
  }
}

export const scenePathRoamingProps = {
  /**
   * @description 工具栏命令列表，形如[{id,label,icon,action}]，
   * 存在内置import、export命令ID，对于外部命令需要传入完整属性，对内置命令只需要传入ID，action为函数
   */
  commands: {
    type: Array as PropType<PathRoamingCommand[]>,
    default: () => [{ id: 'import' }, { id: 'export' }]
  },
  /**
   * @description 漫游路线列表
   */
  paths: {
    type: Array as PropType<PathRoamingPath[]>,
    default: () => []
  },
  /**
   * @description 漫游模型列表
   */
  models: {
    type: Array as PropType<PathRoamingModel[]>,
    default: () => []
  }
}

export const scenePathRoamingEmits = {}

export type ScenePathRoamingProps = ExtractPropTypes<typeof scenePathRoamingProps>
export type ScenePathRoamingEmits = typeof scenePathRoamingEmits
