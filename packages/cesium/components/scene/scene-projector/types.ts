import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes, PropType } from 'vue'

export interface ProjectorLayer {
  id: string
  name: string
  projectorList: Projector[]
}

export interface Projector {
  id: string
  name: string
  description: string
  isProjected: boolean
  projectorType: string
  image: string
  videoSource: {
    protocol: string
    videoUrl: string
  }
  renderType: number
  cameraPosition: {
    x: number
    y: number
    z: number
  }
  orientation: {
    heading: number
    pitch: number
    roll: number
  }
  horizontAngle: number
  verticalAngle: number
  pass: number
  showLine: boolean
  areaCoords: Array<any>
  areaType: string
  heightReference: number
  offsetHeight: number
}

export const sceneProjectorProps = {
  /**
   * @description 投放列表，以图层分类
   */
  projectors: {
    type: Array as PropType<ProjectorLayer[]>,
    default: () => []
  },
  /**
   * @description 默认选择的图层ID
   */
  defaultSelectedLayerId: {
    type: String,
    default: undefined
  },
  /**
   * @description 最大处于投放状态的投放数量，超出后会提示
   */
  maxProjectedNum: {
    type: Number,
    default: 10
  },
  /**
   * @description 是否禁止输入图片地址
   */
  disabledImageUrlInput: {
    type: Boolean,
    default: false
  },
  /**
   * @description 相机模型地址
   */
  modelUrl: {
    type: String,
    default: ''
  },
  /**
   * @description 相机模型偏移量
   */
  modelOffset: {
    type: Object,
    default: () => ({ headingOffset: -90, pitchOffset: 0, rollOffset: 0 })
  },
  /**
   * @description 相机模型缩放比例
   */
  modelScale: {
    type: Number,
    default: 1
  }
}

export const sceneProjectorEmits = {}

export type SceneProjectorProps = ExtractPropTypes<typeof sceneProjectorProps>
export type SceneProjectorEmits = typeof sceneProjectorEmits
