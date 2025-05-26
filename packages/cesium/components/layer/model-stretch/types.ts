import type { ExtractPropTypes } from 'vue'

export const modelStretchProps = {
  /**
   * @description 图层ID
   * @type String
   */
  layerID: {
    type: String,
    default: null
  },
  /**
   * @description 父图层ID
   * @type String
   */
  parentLayerID: {
    type: String,
    default: null
  },
  /**
   * @description 模型高度偏移系数
   * @type Number
   * @default 0
   */
  modelHeightOffset: {
    type: Number,
    default: 0
  },
  /**
   * @description 模型高度偏移系数最大值
   * @type Number
   * @default 100
   */
  maxModelHeightOffset: {
    type: Number,
    default: 100
  },
  /**
   * @description 模型高度偏移系数最小值
   * @type Number
   * @default -100
   */
  minModelHeightOffset: {
    type: Number,
    default: -100
  },
  /**
   * @description 是否开启模型纹理缩放
   * @type Boolean
   * @default false
   */
  enableModelTextureScale: {
    type: Boolean,
    default: false
  },
  /**
   * @description 模型Z轴缩放系数
   * @type Number
   * @default 1
   */
  modelScaleZ: {
    type: Number,
    default: 1
  }
}

export const modelStretchEmits = {}

export type ModelStretchProps = ExtractPropTypes<typeof modelStretchProps>
export type ModelStretchEmits = typeof modelStretchEmits

/**
 * 定义state的数据类型
 */
export interface StateDate {
  /**
   * @description 是否监听了图层添加事件
   * @type Boolean
   * @default false
   */
  isRegisterLayerAddEvent: boolean
  /**
   * @description 模型Z轴缩放系数
   * @type Number
   * @default 1
   */
  modelScaleZ: number
  /**
   * @description 模型高度偏移系数
   * @type Number
   * @default 0
   */
  modelHeightOffset: number
  /**
   * @description 模型中心点坐标
   * @type Cartographic
   */
  modelCenter: Cartographic
  /**
   * @description 模型最大高度范围
   * @type Number
   * @default 0
   */
  modelExtentZMax: number
  /**
   * @description 是否开启模型纹理缩放
   * @type Boolean
   * @default false
   */
  enableModelTextureScale: boolean
}

/**
 * Cesium的模型缓存对象，可以是Cesium3DtileSet或者M3D
 */
export interface ModelCache {
  /**
   * @description 根节点对象
   * @type ModelCacheRoot
   */
  root: ModelCacheRoot
  /**
   * @description 纹理缩放系数
   * @type Object
   */
  textureCoordScale: object
}

/**
 * Cesium的模型缓存的根节点对象
 */
export interface ModelCacheRoot {
  /**
   * @description 模型矩阵对象，Cesium.Matrix4类型
   * @type Object
   */
  transform: object
  /**
   * @description 模型外包盒对象
   * @type BoundingVolume
   */
  boundingVolume: BoundingVolume
}

/**
 * Cesium的模型外包盒对象
 */
export interface BoundingVolume {
  /**
   * @description 模型外包盒最大高度
   * @type Number
   */
  maximumHeight: number
}

/**
 * Common库图层对象
 */
export interface Layer {}

/**
 * Common库图层对象
 */
export interface Map {
  /**
   * @description 通过ID查找图层
   * @type Function
   */
  findLayerById: Function
}

/**
 * 模型变换工具对象
 */
export interface ModelTransformTool {
  /**
   * @description 激活图形化的模型平移工具
   * @type Function
   */
  activeTranslationEditor: Function
  /**
   * @description 激活图形化的模型旋转工具
   * @type Function
   */
  activeRotationEditor: Function
  /**
   * @description 激活图形化的模型拉伸工具
   * @type Function
   */
  activeScaleEditor: Function
  /**
   * @description 模型平移
   * @type Function
   */
  setTranslation: Function
  /**
   * @description 模型旋转
   * @type Function
   */
  setRotation: Function
  /**
   * @description 模型拉伸
   * @type Function
   */
  setScala: Function
  /**
   * @description 根据模型的tansform矩阵获取欧拉角
   * @type Function
   */
  getEulerFromTransform: Function
  /**
   * @description 销毁模型变换工具
   * @type Function
   */
  destroy: Function
  /**
   * @description 初始化模型变换工具
   * @type Function
   */
  initModelEditor: Function
}

/**
 * 定义Cartographic对象
 */
export interface Cartographic {
  /**
   * @description 经度
   * @type Number
   */
  longitude: number
  /**
   * @description 纬度
   * @type Number
   */
  latitude: number
  /**
   * @description 纬度
   * @type Number
   */
  height: number
}
