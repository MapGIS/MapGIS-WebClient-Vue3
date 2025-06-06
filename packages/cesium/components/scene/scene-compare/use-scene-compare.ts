import { reactive, toRefs, watch, onUnmounted, computed } from 'vue'
import type { SetupContext } from 'vue'
import type { SceneCompareProps, SceneCompareEmits } from './types'
import { CompareModeEnum } from './types'
import { zondy } from '@mapgis/webclient-common'
import { useScene } from '@mapgis/webclient-vue3-cesium-hooks'

const { LayerType } = zondy.enum

export const useSceneCompare = (
  props: SceneCompareProps,
  emit: SetupContext<SceneCompareEmits>['emit'],
  layerSelectRef
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'props' and 'emit' variable starts being actually used in the future, please remove them.
  void props
  void emit

  const { Cesium, viewer } = useScene()

  // 状态数据
  const state = reactive({
    // 选中图层Id集合
    checkedLayerIds: [],
    // 参与卷帘的图层类型
    layerTypes: [],
    // 是否使用卷帘
    useCompare: true,
    // 卷帘模式
    mode: props.mode || CompareModeEnum.vertical,
    // 卷帘模式选项
    modeOptions: [],
    // 屏蔽方向,值为1和2
    // 当卷帘模式为'vertical'(左右结构)时,1表示屏蔽左侧,2表示屏蔽右侧
    // 当卷帘模式为'horizontal'(上下结构)时,1表示屏蔽上侧,2表示屏蔽下侧
    direction: props.direction || 1
  })

  // 参与卷帘的图层类型
  state.layerTypes = [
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
    LayerType.cesium3DTilesModelCache,
    LayerType.GeoJSON,
    LayerType.IGSFeature
  ]

  // 卷帘模式选项
  state.modeOptions = [
    {
      label: '左右结构',
      value: CompareModeEnum.vertical
    },
    {
      label: '上下结构',
      value: CompareModeEnum.horizontal
    }
  ]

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

  let slider

  watch([() => state.checkedLayerIds, () => state.mode], () => {
    compare()
  })

  watch([() => state.useCompare], () => {
    if (state.useCompare) {
      compare()
    } else {
      clear()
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
    clear()
  })

  /**
   * @description 移除卷帘视图
   */
  function clear() {
    const innerLayers = layerSelectRef.value.getSelectInnerLayers()
    for (let i = 0; i < innerLayers.length; i++) {
      const layer = innerLayers[i]
      layer.swipeEnabled = false
      layer.swipeInverse = 0
    }
    const container = document.getElementById(viewer.container.id).parentNode
    const slider = document.getElementsByClassName('slider')
    if (slider.length > 0) {
      container.removeChild(slider[0])
    }
  }

  /**
   * @description 开启卷帘
   */
  function compare() {
    clear()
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
      splitPosition = slider.offsetLeft / slider.parentElement.offsetWidth
    } else if (state.mode === CompareModeEnum.horizontal) {
      type = Cesium.SwipeModeType.VERTICAL
      splitPosition = slider.offsetTop / slider.parentElement.offsetHeight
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
    let sliderClassName = 'slider'
    let swiperClassName = 'compare-swiper'
    if (state.mode === CompareModeEnum.vertical) {
      sliderClassName = 'slider'
      swiperClassName = 'compare-swiper'
    } else if (state.mode === CompareModeEnum.horizontal) {
      sliderClassName = 'slider slider-horizontal'
      swiperClassName = 'compare-swiper compare-swiper-horizontal'
    }
    const container: any = document.getElementById(viewer.container.id).parentNode
    slider = container.getElementsByClassName('slider')
    let swiper
    if (slider.length === 0) {
      slider = document.createElement('div')
      slider.className = sliderClassName
      swiper = document.createElement('div')
      swiper.className = swiperClassName
      slider.appendChild(swiper)
      container.appendChild(slider)
    } else {
      slider = slider[0]
      swiper = document.getElementsByClassName('compare-swiper')[0]
    }
    slider.className = sliderClassName
    slider.style.left = ''
    slider.style.top = ''
    swiper.className = swiperClassName

    const handler = new Cesium.ScreenSpaceEventHandler(slider)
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
        splitPosition = (slider.offsetLeft + relativeOffset) / slider.parentElement.offsetWidth
        slider.style.left = 100.0 * splitPosition + '%'
      } else if (state.mode === CompareModeEnum.horizontal) {
        if (movement) {
          relativeOffset = movement.endPosition.y
        }
        splitPosition = (slider.offsetTop + relativeOffset) / slider.parentElement.offsetHeight
        slider.style.top = 100.0 * splitPosition + '%'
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
    const innerLayers = layerSelectRef.value.getSelectInnerLayers()
    for (let i = 0; i < innerLayers.length; i++) {
      const layer = innerLayers[i]
      layer.swipeEnabled = true
      layer.swipeInverse = state.direction === 1 ? 1 : -1
    }
  }

  return { ...toRefs(state), directionLabel1, directionLabel2, clear }
}
