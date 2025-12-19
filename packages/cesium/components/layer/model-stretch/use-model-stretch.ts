import { reactive, toRefs, onMounted, watch, computed } from 'vue'
import type { SetupContext } from 'vue'
import type { ModelStretchProps, ModelStretchEmits } from './types'
import { useScene } from '@mapgis/webclient-vue3-cesium-hooks'
import { getInnerLayerAsync, isSublayer } from '@mapgis/webclient-vue3-common-utils'
import { LayerType, SubLayerType } from '@mapgis/webclient-common'

export const useModelStretch = (
  props: ModelStretchProps,
  emit: SetupContext<ModelStretchEmits>['emit'],
  layerSelectRef
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { sceneViewCesium, zondy, Cesium } = useScene()

  // 状态数据
  const state = reactive({
    selectedLayerId: '',
    stretchFactor: props.stretchFactor,
    stretchReferenceHeight: props.stretchReferenceHeight,
    enableModelTextureScale: props.enableModelTextureScale,
    // 模型拉伸图层标题对
    stretchLayerTitlePair: { title: '', tip: '' },
    // 图层类型列表
    layerTypes: [LayerType.M3DModelCache, LayerType.cesium3DTilesModelCache, LayerType.IGSScene],
    // 子图层类型列表
    sublayerTypes: [SubLayerType.IGSSceneSub, SubLayerType.IGSSceneSubM3DCache]
  })

  // 模型拉伸图层
  let stretchLayer = props.layer
  // 模型拉伸Inner图层
  let stretchInnerLayer

  // 是否显示图层选择器
  const showLayerSelect = computed(() => {
    if (props.layer) {
      return false
    }

    if (props.layerId && props.layerId !== '') {
      return false
    }

    return true
  })

  // 监听layerId、sublayerId的变化
  watch([() => props.layerId, () => props.sublayerId], () => {
    _init()
  })

  // 监听props.layer属性发生变化
  watch(
    () => props.layer,
    () => {
      stretchLayer = props.layer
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
        _updateExtendProps('stretchFactor', state.stretchFactor)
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
        _updateExtendProps('stretchReferenceHeight', state.stretchReferenceHeight)
        stretchInnerLayer.stretchReferenceHeight = state.stretchReferenceHeight
      }
    }
  )

  // 监听enableModelTextureScale属性发生变换
  watch(
    () => state.enableModelTextureScale,
    () => {
      if (stretchInnerLayer) {
        _updateExtendProps('enableModelTextureScale', state.enableModelTextureScale)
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
    stretchLayer = layerSelectRef.value.getSelectLayers()[0]
    _init()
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
   * 根据传入的layerId、sublayerId和layer来构造组件的必要参数，组件加载完毕或者layerId等发生变化都会触发该方法
   */
  function _init() {
    getInnerLayerAsync({
      layerId: props.layerId,
      sublayerId: props.sublayerId,
      layer: stretchLayer,
      view: sceneViewCesium,
      zondy,
      callback: result => {
        stretchLayer = result.layer
        stretchInnerLayer = result.innerLayer

        _initLayerTitlePair()

        // 更新界面参数
        state.stretchFactor = stretchLayer.extendProps?.stretchFactor || 1
        state.stretchReferenceHeight = stretchLayer.extendProps?.stretchReferenceHeight || 0
        state.enableModelTextureScale = stretchLayer.extendProps?.enableModelTextureScale || false
        stretch(state.stretchFactor, state.stretchReferenceHeight, state.enableModelTextureScale)
      }
    })
  }

  // 模型变换图层标题对
  function _initLayerTitlePair() {
    if (stretchLayer) {
      if (isSublayer(stretchLayer, zondy)) {
        state.stretchLayerTitlePair = {
          title: stretchLayer.title,
          tip: `${stretchLayer.layer.title}/${stretchLayer.title}`
        }
      } else {
        state.stretchLayerTitlePair = {
          title: stretchLayer.title,
          tip: stretchLayer.title
        }
      }
    }
  }

  /**
   * 更新图层对象的extendProps属性
   * @param {String} key 属性名称
   * @param {any} value 属性值
   */
  function _updateExtendProps(key: string, value: any) {
    if (stretchLayer && stretchLayer.extendProps) {
      stretchLayer.extendProps[key] = value
    }
  }

  return { ...toRefs(state), showLayerSelect, handleLayerSelectChange, stretch }
}
