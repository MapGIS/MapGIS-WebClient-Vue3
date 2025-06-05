import { reactive, toRefs, watch, onUnmounted } from 'vue'
import type { SetupContext } from 'vue'
import type { MapCompareProps, MapCompareEmits } from './types'
import { ModeEnum } from './types'
import { zondy } from '@mapgis/webclient-common'
import { Compare } from './mapboxgl-compare'
import './style/mapbox-gl-compare.less'
import { useMap } from '@mapgis/webclient-vue3-mapboxgl-hooks'

const { LayerType } = zondy.enum

export const useMapCompare = (
  props: MapCompareProps,
  emit: SetupContext<MapCompareEmits>['emit'],
  layerSelectRef,
  compareRef
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'props' and 'emit' variable starts being actually used in the future, please remove them.
  void props
  void emit

  const { map } = useMap()

  // 状态数据
  const state = reactive({
    // 选中图层Id集合
    checkedLayerIds: props.checkedLayerIds || [],
    // 参与卷帘的图层类型
    layerTypes: [],
    // 是否使用卷帘
    useCompare: true,
    // 卷帘模式
    mode: props.mode || ModeEnum.vertical,
    // 卷帘模式选项
    modeOptions: [],
    // 屏蔽方向,值为1和2
    // 当卷帘模式为'vertical'(左右结构)时,1表示屏蔽左侧,2表示屏蔽右侧
    // 当卷帘模式为'horizontal'(上下结构)时,1表示屏蔽上侧,2表示屏蔽下侧
    direction: props.direction || 1,
    // 第一个卷帘视图
    firstMapView: undefined,
    // 第二个卷帘视图
    secondMapView: undefined,
    // 第一个卷帘视图的map对象
    firstMap: undefined,
    // 第二个卷帘视图的map对象
    secondMap: undefined,
    // 卷帘视图目标容器的id或者className
    teleportTo: undefined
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
    LayerType.webTile
  ]

  // 卷帘模式选项
  state.modeOptions = [
    {
      label: '左右结构',
      value: ModeEnum.vertical
    },
    {
      label: '上下结构',
      value: ModeEnum.horizontal
    }
  ]

  // 卷帘对象
  let compareObject

  // 获取地图视图的父容器，找到该父容器的id或者className作为teleport的目标绑定容器，将卷帘挂在到该父容器上
  const mapDiv = document.getElementsByClassName('mapgis-web-map mapboxgl-map')[0]
  const mapParentNode: any = mapDiv.parentNode
  if (mapParentNode?.id && mapParentNode?.id !== '') {
    state.teleportTo = `#${mapParentNode.id}`
  } else if (mapParentNode?.className && mapParentNode?.className !== '') {
    state.teleportTo = `.${mapParentNode.className}`
  }

  watch([() => state.checkedLayerIds, () => state.direction], () => {
    _updateCompareMap(state.firstMap, true)
    _updateCompareMap(state.secondMap, false)
  })

  watch(
    () => state.mode,
    () => {
      _initCompareView()
    }
  )

  /**
   * @description 更新分析图层列表
   */
  function updateLayers() {
    layerSelectRef.value?.updateLayers()
  }

  /**
   * @param {Object} a The first Mapbox GL Map
   * @param {Object} b The second Mapbox GL Map
   * @param {string|HTMLElement} container An HTML Element, or an element selector string for the compare container. It should be a wrapper around the two map Elements.
   * @param {Object} options
   * @param {string} [options.orientation=vertical] The orientation of the compare slider. `vertical` creates a vertical slider bar to compare one map on the left (map A) with another map on the right (map B). `horizontal` creates a horizontal slider bar to compare on mop on the top (map A) and another map on the bottom (map B).
   * @param {boolean} [options.mousemove=false] If `true` the compare slider will move with the cursor, otherwise the slider will need to be dragged to move.
   * @example
   * var compare = new mapboxgl.Compare(beforeMapView, afterMapView, '#wrapper', {
   *   orientation: 'vertical',
   *   mousemove: true
   * });
   * @see [Swipe between maps](https://www.mapbox.com/mapbox-gl-js/example/mapbox-gl-compare/)
   */
  function _compare(a, b, container, options) {
    return new Compare(a, b, container, options)
  }

  /**
   * @description 第一个视图加载函数
   * @param payload
   */
  function handleFirstMapViewLoad(payload) {
    state.firstMapView = payload.mapView
    state.firstMap = payload.map
    _updateCompareMap(state.firstMap, true)
    _initCompareView()
  }

  /**
   * @description 第二个视图加载函数
   * @param payload
   */
  function handleSecondMapViewLoad(payload) {
    state.secondMapView = payload.mapView
    state.secondMap = payload.map
    _updateCompareMap(state.secondMap, false)
    _initCompareView()
  }

  /**
   * 更新卷帘视图
   * @param compareMap 视图对象
   * @param isFirstMap 是否为第一个视图
   */
  function _updateCompareMap(compareMap, isFirstMap) {
    if (!compareMap) {
      return
    }
    // 先清空map
    compareMap.removeAll()
    const { direction } = state
    let layerIds
    const layers = []
    const unCheckedLayerIds = layerSelectRef.value.getUnCheckedLayerIds()
    if (isFirstMap) {
      if (direction === 2) {
        // 左右结构，屏蔽右侧
        // 上下结构，屏蔽下侧
        // 不被屏蔽的一侧，需显示所有图层，将被选中的图层调整显示在不选中图层上面
        layerIds = unCheckedLayerIds.concat(state.checkedLayerIds)
      } else {
        layerIds = layerSelectRef.value.getUnCheckedLayerIds()
      }
    } else {
      if (direction === 1) {
        // 左右结构，屏蔽左侧
        // 上下结构，屏蔽上侧
        // 不被屏蔽的一侧，需显示所有图层，将被选中的图层调整显示在不选中图层上面
        layerIds = unCheckedLayerIds.concat(state.checkedLayerIds)
      } else {
        layerIds = layerSelectRef.value.getUnCheckedLayerIds()
      }
    }
    if (layerIds && layerIds.length) {
      let extent
      for (let i = 0; i < layerIds.length; i++) {
        const layer = map.findLayerById(layerIds[i])
        layers.push(layer)
        if (layerIds[i] === state.checkedLayerIds[state.checkedLayerIds.length - 1]) {
          // 将选中的最后一个图层(未被屏蔽那侧，显示在最上面的图层)的范围，设置成卷帘两个视图的范围，保证视图范围一致
          extent = layer.extent
        }
      }
      // 添加图层
      compareMap.addMany(layers)
      if (extent) {
        setTimeout(() => {
          state.firstMapView.flyTo({
            extent
          })
          state.secondMapView.flyTo({
            extent
          })
        }, 100)
      }
    }
  }

  /**
   * @description 初始化卷帘视图
   */
  function _initCompareView() {
    clear()
    if (state.firstMapView && state.secondMapView) {
      const parent = compareRef.value
      compareObject = _compare(state.firstMapView.getInnerView(), state.secondMapView.getInnerView(), parent, {
        // mousemove: true,
        orientation: state.mode
      })
    }
  }

  /**
   * @description 移除卷帘视图
   */
  function clear() {
    if (compareObject) {
      compareObject.remove()
    }
  }

  onUnmounted(() => {
    clear()
  })

  return {
    ...toRefs(state),
    layerSelectRef,
    updateLayers,
    handleFirstMapViewLoad,
    handleSecondMapViewLoad,
    clear
  }
}
