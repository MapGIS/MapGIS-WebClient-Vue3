import { reactive, toRefs, onMounted, onUnmounted, watch } from 'vue'
import type { SetupContext } from 'vue'
import type {
  ModelStretchProps,
  ModelStretchEmits,
  ModelCache,
  ModelTransformTool,
  Cartographic,
  StateDate
} from './types'
import { useScene } from '@mapgis/webclient-vue3-cesium-hooks'
import { getInnerLayerAsync } from '@mapgis/webclient-vue3-common-utils'

export const useModelStretch = (props: ModelStretchProps, emit: SetupContext<ModelStretchEmits>['emit']) => {
  void props
  void emit

  const { sceneView, zondy, viewer, Cesium } = useScene()

  let modelTransformTool: ModelTransformTool
  let innerLayer: ModelCache

  // 状态数据
  const state = reactive<StateDate>({
    isRegisterLayerAddEvent: false,
    modelScaleZ: 1,
    modelHeightOffset: 0,
    modelCenter: null,
    modelExtentZMax: 0,
    enableModelTextureScale: false
  })

  // 监听layerID属性发生变换
  watch(
    () => props.layerID,
    () => {
      _init()
    }
  )

  // 监听props.modelHeightOffset属性发生变换
  watch(
    () => props.modelHeightOffset,
    () => {
      state.modelHeightOffset = props.modelHeightOffset
    }
  )

  // 监听props.enableModelTextureScale属性发生变换
  watch(
    () => props.enableModelTextureScale,
    () => {
      state.enableModelTextureScale = props.enableModelTextureScale
    }
  )

  // 监听props.modelScaleZ属性发生变换
  watch(
    () => props.modelScaleZ,
    () => {
      state.modelScaleZ = props.modelScaleZ
      scaleModel(state.modelScaleZ)
    }
  )

  // 监听enableModelTextureScale属性发生变换
  watch(
    () => state.enableModelTextureScale,
    () => {
      if (innerLayer) {
        if (state.enableModelTextureScale) {
          innerLayer.textureCoordScale = new Cesium.Cartesian2(1, state.modelScaleZ)
        } else {
          innerLayer.textureCoordScale = new Cesium.Cartesian2(1, 1)
        }
      }
    }
  )

  // 组件加载完毕事件
  onMounted(() => {
    _init()
  })

  // 组件销毁事件
  onUnmounted(() => {
    _destory()
  })

  /**
   * 根据传入的layerID和parentLayerID来构造组件的必要参数，组件加载完毕或者layerID发生变化都会触发该方法
   */
  const _init = () => {
    state.modelHeightOffset = props.modelHeightOffset
    state.enableModelTextureScale = props.enableModelTextureScale
    state.modelScaleZ = props.modelScaleZ
    getInnerLayerAsync({
      layerID: props.layerID,
      parentLayerID: props.parentLayerID,
      view: sceneView,
      callback: (result: { innerLayer: ModelCache }) => {
        innerLayer = result.innerLayer
        _initModelTransformTool(innerLayer, viewer)
        state.modelCenter = _getModelCenter(innerLayer)
        state.modelExtentZMax = innerLayer.root.boundingVolume.maximumHeight
        scaleModel(state.modelScaleZ)
      }
    })
  }

  /**
   * 销毁组件方法
   */
  const _destory = () => {
    _destroyTransformTool(modelTransformTool)
  }

  /**
   * 初始化模型变换工具
   * @param {Object} innerLayer Cesium地图引擎中的图层对象
   * @param {Object} viewer Cesium地图引擎对象
   */
  const _initModelTransformTool = (innerLayer: object, viewer: object) => {
    _destroyTransformTool(modelTransformTool)
    modelTransformTool = new zondy.cesium.ModelTransformTool(innerLayer)
    modelTransformTool.initModelEditor(viewer)
  }

  /**
   * 销毁模型变换工具
   * @param {ModelTransformTool} modelTransformTool ModelTransformTool对象
   */
  const _destroyTransformTool = (modelTransformTool: ModelTransformTool) => {
    if (modelTransformTool) {
      modelTransformTool.destroy()
    }
  }

  /**
   * 获取模型中心点
   * @param {ModelCache} innerLayer Cesium的图层对象
   * @return {Cartographic} 模型中心点
   */
  const _getModelCenter = (innerLayer: ModelCache): Cartographic => {
    const cartesian3 = Cesium.Matrix4.getTranslation(innerLayer.root.transform, new Cesium.Cartesian3())
    const cartographic = Cesium.Cartographic.fromCartesian(cartesian3)
    return {
      longitude: Cesium.Math.toDegrees(cartographic.longitude),
      latitude: Cesium.Math.toDegrees(cartographic.latitude),
      height: cartographic.height
    }
  }

  /**
   * 缩放模型对象
   * @param {Number} modelScaleZ Z轴模型缩放系数
   */
  const scaleModel = (modelScaleZ: Number) => {
    if (modelTransformTool) {
      // 模型Z轴缩放
      modelTransformTool.setScala(1, 1, modelScaleZ)
      // 计算顶部到原点距离
      const originToTop = state.modelExtentZMax + state.modelHeightOffset - state.modelCenter.height
      // 计算向下平移的距离,记得最后加上负号
      const downHeight = originToTop * state.modelScaleZ + state.modelCenter.height
      // 模型平移
      modelTransformTool.setTranslation(state.modelCenter.longitude, state.modelCenter.latitude, downHeight)
      // 应用纹理缩放
      if (state.enableModelTextureScale) {
        innerLayer.textureCoordScale = new Cesium.Cartesian2(1, state.modelScaleZ)
      }
    }
  }

  return { ...toRefs(state), scaleModel }
}
