import { reactive, toRefs, onMounted, watch } from 'vue'
import type { SetupContext } from 'vue'
import type { ModelStretchProps, ModelStretchEmits } from './types'
import { useScene } from '@mapgis/webclient-vue3-cesium-hooks'
import { getInnerLayerAsync } from '@mapgis/webclient-vue3-common-utils'

export const useModelStretch = (
  props: ModelStretchProps,
  emit: SetupContext<ModelStretchEmits>['emit'],
  layerSelectRef
) => {
  void props
  void emit

  const { sceneView, Cesium } = useScene()

  // 状态数据
  const state = reactive({
    selectedLayerId: '',
    layerId: props.layerId,
    parentLayerId: props.parentLayerId,
    stretchFactor: props.stretchFactor,
    stretchReferenceHeight: props.stretchReferenceHeight,
    enableModelTextureScale: props.enableModelTextureScale
  })

  // 模型拉伸图层
  let stretchInnerLayer

  // 监听props.layerId属性发生变换
  watch(
    () => props.layerId,
    () => {
      state.layerId = props.layerId
      _init()
    }
  )

  // 监听props.stretchFactor属性发生变换
  watch(
    () => props.stretchFactor,
    () => {
      state.stretchFactor = props.stretchFactor
    }
  )

  // 监听props.stretchReferenceHeight属性发生变换
  watch(
    () => props.stretchReferenceHeight,
    () => {
      state.stretchReferenceHeight = props.stretchReferenceHeight
    }
  )

  // 监听props.enableModelTextureScale属性发生变换
  watch(
    () => props.enableModelTextureScale,
    () => {
      state.enableModelTextureScale = props.enableModelTextureScale
    }
  )

  // 监听stretchFactor属性发生变换
  watch(
    () => state.stretchFactor,
    () => {
      if (stretchInnerLayer) {
        stretchInnerLayer.stretchFactor = state.stretchFactor
        if (!state.enableModelTextureScale) {
          stretchInnerLayer.textureCoordScale = new Cesium.Cartesian2(1, state.stretchFactor)
        }
      }
    }
  )

  // 监听stretchReferenceHeight属性发生变换
  watch(
    () => state.stretchReferenceHeight,
    () => {
      if (stretchInnerLayer) {
        stretchInnerLayer.stretchReferenceHeight = state.stretchReferenceHeight
      }
    }
  )

  // 监听enableModelTextureScale属性发生变换
  watch(
    () => state.enableModelTextureScale,
    () => {
      if (stretchInnerLayer) {
        if (state.enableModelTextureScale) {
          stretchInnerLayer.textureCoordScale = new Cesium.Cartesian2(1, 1)
        } else {
          stretchInnerLayer.textureCoordScale = new Cesium.Cartesian2(1, state.stretchFactor)
        }
      }
    }
  )

  // 组件加载完毕事件
  onMounted(() => {
    _init()
  })

  /**
   * 模型图层选择改变
   */
  function handleLayerSelectChange() {
    stretchInnerLayer = layerSelectRef.value.getSelectInnerLayers()[0]
    stretch(state.stretchFactor, state.stretchReferenceHeight, state.enableModelTextureScale)
  }

  /**
   * 模型拉伸
   *
   * @param stretchFactor
   */
  function stretch(
    stretchFactor: number = state.stretchFactor,
    stretchReferenceHeight: number = state.stretchReferenceHeight,
    enableModelTextureScale: boolean = state.enableModelTextureScale
  ) {
    if (stretchInnerLayer) {
      stretchInnerLayer.enableStretch = true
      stretchInnerLayer.stretchFactor = stretchFactor
      stretchInnerLayer.stretchReferenceHeight = stretchReferenceHeight
      if (enableModelTextureScale) {
        stretchInnerLayer.textureCoordScale = new Cesium.Cartesian2(1, 1)
      } else {
        stretchInnerLayer.textureCoordScale = new Cesium.Cartesian2(1, stretchFactor)
      }
    }
  }

  /**
   * 根据传入的layerId和parentLayerId来构造组件的必要参数，组件加载完毕或者layerId发生变化都会触发该方法
   */
  function _init() {
    getInnerLayerAsync({
      layerId: props.layerId,
      parentLayerId: props.parentLayerId,
      view: sceneView,
      callback: (result: { innerLayer }) => {
        stretchInnerLayer = result.innerLayer
        stretch(state.stretchFactor, state.stretchReferenceHeight, state.enableModelTextureScale)
      }
    })
  }

  return { ...toRefs(state), sceneView, handleLayerSelectChange, stretch }
}
