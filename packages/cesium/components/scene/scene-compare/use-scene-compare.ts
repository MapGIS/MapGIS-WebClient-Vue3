import { reactive, toRefs, watch, onUnmounted, computed, onActivated, onDeactivated } from 'vue'
import type { SetupContext } from 'vue'
import type { SceneCompareProps, SceneCompareEmits } from './types'
import { CompareModeEnum } from './types'
import { LayerType, SubLayerType } from '@mapgis/webclient-common'
import { useScene, useElement } from '@mapgis/webclient-vue3-cesium-hooks'

export const useSceneCompare = (
  props: SceneCompareProps,
  emit: SetupContext<SceneCompareEmits>['emit'],
  layerSelectRef
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { Cesium, viewer } = useScene()
  const { createViewerElement, destroyViewerElement, getViewerElement } = useElement()

  // 状态数据
  const state = reactive({
    // 选中图层Id集合
    checkedLayerIds: [],
    // 是否使用卷帘
    useCompare: true,
    // 卷帘模式
    mode: props.mode || CompareModeEnum.vertical,
    // 卷帘模式选项
    modeOptions: [
      {
        label: '左右结构',
        value: CompareModeEnum.vertical
      },
      {
        label: '上下结构',
        value: CompareModeEnum.horizontal
      }
    ],
    // 屏蔽方向,值为1和2
    // 当卷帘模式为'vertical'(左右结构)时,1表示屏蔽左侧,2表示屏蔽右侧
    // 当卷帘模式为'horizontal'(上下结构)时,1表示屏蔽上侧,2表示屏蔽下侧
    direction: props.direction || 1,
    // 参与卷帘的图层类型
    layerTypes: [
      LayerType.ArcGISMapImage,
      LayerType.ArcGISTile,
      LayerType.ArcGISVectorTile,
      LayerType.IGSFeature,
      LayerType.GeoJSON,
      LayerType.IGSImage,
      LayerType.IGSImageTile,
      LayerType.IGSMapImage,
      LayerType.IGSTile,
      LayerType.IGSVectorTile,
      LayerType.WMS,
      LayerType.WMTS,
      LayerType.WFS,
      LayerType.webTile,
      LayerType.IGSScene,
      LayerType.M3DModelCache,
      LayerType.cesium3DTilesModelCache
    ],
    // 子图层类型列表
    sublayerTypes: [SubLayerType.IGSSceneSub, SubLayerType.IGSSceneSubM3DCache]
  })

  // 参与卷帘的图层对象集
  let layers
  // 卷帘操控元素
  let sliderElement
  // 卷帘操控元素的class类
  const silderElementClassName = 'cesium-viewer-compare-slider-container'

  // 屏蔽方向选项值为1时，对应的选项label
  const directionLabel1 = computed(() => {
    let label
    if (state.mode === CompareModeEnum.horizontal) {
      label = '上侧'
    } else if (state.mode === CompareModeEnum.vertical) {
      label = '左侧'
    }
    return label
  })

  // 屏蔽方向选项值为2时，对应的选项label
  const directionLabel2 = computed(() => {
    let label
    if (state.mode === CompareModeEnum.horizontal) {
      label = '下侧'
    } else if (state.mode === CompareModeEnum.vertical) {
      label = '右侧'
    }
    return label
  })

  watch([() => state.checkedLayerIds, () => state.mode, () => state.useCompare], () => {
    if (state.useCompare && state.checkedLayerIds.length > 0) {
      compare()
    } else {
      clearState()
    }
  })

  watch(
    () => state.direction,
    () => {
      viewer.scene.swipeController.inverse = state.direction === 1 ? true : false
      _compareLayers()
    }
  )

  onUnmounted(() => {
    clearState()
  })

  onActivated(() => {
    if (state.useCompare && state.checkedLayerIds.length > 0) {
      compare()
    }
  })

  onDeactivated(() => {
    clearState()
  })

  /**
   * @description 移除卷帘视图
   */
  function clearState() {
    if (layers && layers.length > 0) {
      for (let i = 0; i < layers.length; i++) {
        const layer = layers[i]
        const swipeEnabled = false
        const swipeInverse = 0
        const extensionOptions = { ...layer.extensionOptions, swipeEnabled, swipeInverse }
        layer.extensionOptions = extensionOptions
      }
    }

    destroyViewerElement(viewer, silderElementClassName)
  }

  /**
   * @description 开启卷帘
   */
  function compare() {
    clearState()
    sliderCompare()
  }
  /**
   * @description 上下结构，左右结构卷帘
   */
  function sliderCompare() {
    _initSlider()

    let splitPosition = 0.5
    let type = Cesium.SwipeModeType.HORIZONTAL
    if (state.mode === CompareModeEnum.vertical) {
      type = Cesium.SwipeModeType.HORIZONTAL
      splitPosition = sliderElement.offsetLeft / sliderElement.parentElement.offsetWidth
    } else if (state.mode === CompareModeEnum.horizontal) {
      type = Cesium.SwipeModeType.VERTICAL
      splitPosition = sliderElement.offsetTop / sliderElement.parentElement.offsetHeight
    }
    viewer.scene.swipeController = {
      region: splitPosition,
      type,
      inverse: state.direction === 1 ? true : false
    }

    _compareLayers()
  }
  /**
   * @description 初始化上下结构，左右结构卷帘的
   */
  function _initSlider() {
    let sliderClassName
    let swiperClassName

    if (state.mode === CompareModeEnum.vertical) {
      sliderClassName = silderElementClassName
      swiperClassName = 'compare-swiper'
    } else if (state.mode === CompareModeEnum.horizontal) {
      sliderClassName = `${silderElementClassName} slider-horizontal`
      swiperClassName = 'compare-swiper compare-swiper-horizontal'
    }

    sliderElement = getViewerElement(viewer, sliderClassName)

    if (!sliderElement) {
      sliderElement = createViewerElement(viewer, 'div', sliderClassName, null)
      sliderElement.style.left = ''
      sliderElement.style.top = ''

      // swiper
      const swiperElement = document.createElement('div')
      swiperElement.className = swiperClassName
      sliderElement.appendChild(swiperElement)
    }

    const handler = new Cesium.ScreenSpaceEventHandler(sliderElement)
    let moveActive = false
    function move(movement) {
      if (!moveActive) {
        return
      }
      let splitPosition
      let relativeOffset = 0
      if (state.mode === CompareModeEnum.vertical) {
        if (movement) {
          relativeOffset = movement.endPosition.x
        }
        splitPosition = (sliderElement.offsetLeft + relativeOffset) / sliderElement.parentElement.offsetWidth
        sliderElement.style.left = 100.0 * splitPosition + '%'
      } else if (state.mode === CompareModeEnum.horizontal) {
        if (movement) {
          relativeOffset = movement.endPosition.y
        }
        splitPosition = (sliderElement.offsetTop + relativeOffset) / sliderElement.parentElement.offsetHeight
        sliderElement.style.top = 100.0 * splitPosition + '%'
      }
      viewer.scene.swipeController.region = splitPosition
    }
    //鼠标左键按下事件
    handler.setInputAction(function () {
      moveActive = true
    }, Cesium.ScreenSpaceEventType.LEFT_DOWN)
    //鼠标左键抬起事件
    handler.setInputAction(function () {
      moveActive = false
    }, Cesium.ScreenSpaceEventType.LEFT_UP)
    //滑动事件的开始
    handler.setInputAction(function () {
      moveActive = true
    }, Cesium.ScreenSpaceEventType.PINCH_START)
    //滑动事件的结束
    handler.setInputAction(function () {
      moveActive = false
    }, Cesium.ScreenSpaceEventType.PINCH_END)
    //鼠标移动事件
    handler.setInputAction(move, Cesium.ScreenSpaceEventType.MOUSE_MOVE)
    //滑动事件
    handler.setInputAction(move, Cesium.ScreenSpaceEventType.PINCH_MOVE)
  }

  /**
   * @description 设置已勾选图层的卷帘状态
   */
  function _compareLayers() {
    layers = layerSelectRef.value.getSelectLayers()
    for (let i = 0; i < layers.length; i++) {
      const layer = layers[i]
      // 问题原因：直接修改innerLayer对象上的属性，如果图层有子图层，设置子图层的显示隐藏后，
      // innerLayer对象上的属性会被恢复默认值，导致这里设置的卷帘效果失效
      // 修改说明：改成修改commonLayer对象上的extensionOptions属性
      // 修改人：龚跃健 2025-12-31
      const swipeEnabled = true
      const swipeInverse = state.direction === 1 ? 1 : -1
      const extensionOptions = { ...layer.extensionOptions, swipeEnabled, swipeInverse }
      layer.extensionOptions = extensionOptions
    }
  }

  return { ...toRefs(state), directionLabel1, directionLabel2, clearState }
}
