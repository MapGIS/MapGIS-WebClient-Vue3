import { reactive, toRefs, watch, onUnmounted, onActivated, onDeactivated } from 'vue'
import type { SetupContext } from 'vue'
import type { MapCompareProps, MapCompareEmits } from './types'
import { CompareModeEnum } from './types'
import { Extent } from '@mapgis/webclient-common'
import { Compare } from './mapboxgl-compare'
import './style/mapbox-gl-compare.less'
import { useMap } from '@mapgis/webclient-vue3-mapboxgl-hooks'

export const useMapCompare = (
  props: MapCompareProps,
  emit: SetupContext<MapCompareEmits>['emit'],
  layerSelectRef,
  compareRef
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { mapViewMapboxgl, map, zondy } = useMap()

  const { LayerType, LayerEventType, LoadStatus } = zondy.enum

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
    // 卷帘视图目标容器的id或者className
    teleportTo: undefined,
    // 地图视图最大显示范围
    fullExtent: undefined,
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
      LayerType.webTile
    ],
    // 子图层类型列表
    sublayerTypes: []
  })

  // 第一个卷帘视图
  let firstMapView
  // 第二个卷帘视图
  let secondMapView
  // 第一个卷帘视图的map对象
  let firstMap
  // 第二个卷帘视图的map对象
  let secondMap

  // 卷帘对象
  let compareObject

  // 第一个视图的最后加载的图层是否已加载完成
  let firstMapLastLayerLoaded = false

  // 第二个视图的最后加载的图层是否已加载完成
  let secondMapLastLayerLoaded = false

  // 上一次选中的图层Id集合
  let preCheckedLayerIds

  // 获取MapboxGL地图元素
  state.teleportTo = `#${mapViewMapboxgl.getInnerView().getContainer().id}`

  watch([() => state.checkedLayerIds, () => state.direction], () => {
    const unCheckedLayerIds = layerSelectRef.value.getUnselectedLayerIds()
    const layerIds = unCheckedLayerIds.concat(state.checkedLayerIds)
    // 取所有图层的最大范围为卷帘视图的最大视图范围
    state.fullExtent = _getLayersExtent(layerIds)

    // 如果上一次选中的图层Id集合为空，则会销毁参与卷帘的两个视图
    // 再次勾选图层的时候，会重新加载视图，在视图load事件里，会初始化卷帘，这边避免重复初始化卷帘
    if (!preCheckedLayerIds || preCheckedLayerIds.length === 0) {
      preCheckedLayerIds = state.checkedLayerIds
      return
    }
    preCheckedLayerIds = state.checkedLayerIds
    if (state.checkedLayerIds && state.checkedLayerIds.length > 0) {
      _updateCompareMap(firstMap, true)
      _updateCompareMap(secondMap, false)
    } else {
      firstMap = undefined
      secondMap = undefined
    }
  })

  watch([() => state.mode], () => {
    if (firstMapLastLayerLoaded && secondMapLastLayerLoaded) {
      // 初始化卷帘的时候，需先确保两边的mapView已初始化(至少都加了一个图层，确保两边坐标系信息一致)，
      // 这里是等最后一个图层加载完成后再去初始化卷帘组件
      _initCompareView()
    }
  })

  onUnmounted(() => {
    clearState()
  })

  onActivated(() => {
    if (firstMapLastLayerLoaded && secondMapLastLayerLoaded) {
      // 初始化卷帘的时候，需先确保两边的mapView已初始化(至少都加了一个图层，确保两边坐标系信息一致)，
      // 这里是等最后一个图层加载完成后再去初始化卷帘组件
      _initCompareView()
    }
  })

  onDeactivated(() => {
    clearState()
  })

  /**
   * @description 移除卷帘视图
   */
  function clearState() {
    if (compareObject) {
      compareObject.remove()
    }
  }

  /**
   * @description 第一个视图加载函数
   * @param payload
   */
  function handleFirstMapViewLoad(payload) {
    firstMapView = payload.mapViewMapboxgl
    firstMap = payload.map

    _initCompareMap()
  }

  /**
   * @description 第二个视图加载函数
   * @param payload
   */
  function handleSecondMapViewLoad(payload) {
    secondMapView = payload.mapViewMapboxgl
    secondMap = payload.map

    _initCompareMap()
  }

  /**
   * @description 初始化地图视图
   */
  function _initCompareMap() {
    if (firstMap && secondMap) {
      firstMapLastLayerLoaded = false
      secondMapLastLayerLoaded = false
      _updateCompareMap(firstMap, true)
      _updateCompareMap(secondMap, false)

      // 初始化的时候，以选中图层的最大范围为视图范围
      const extent = _getLayersExtent(state.checkedLayerIds)
      firstMapView.flyTo({ extent })
      secondMapView.flyTo({ extent })
    }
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

    const { direction } = state

    const layers = []
    const unCheckedLayerIds = layerSelectRef.value.getUnselectedLayerIds()

    // 将被选中的图层调整显示在不选中图层上面
    const layerIds = unCheckedLayerIds.concat(state.checkedLayerIds)

    let showSelectedLayers = false

    if (isFirstMap) {
      if (direction === 2) {
        // 左右结构，屏蔽右侧
        // 上下结构，屏蔽下侧
        // 不被屏蔽的一侧，需显示所有图层
        showSelectedLayers = true
      } else {
        showSelectedLayers = false
      }
    } else {
      if (direction === 1) {
        // 左右结构，屏蔽左侧
        // 上下结构，屏蔽上侧
        // 不被屏蔽的一侧，需显示所有图层
        showSelectedLayers = true
      } else {
        showSelectedLayers = false
      }
    }

    if (layerIds && layerIds.length) {
      for (let i = 0; i < layerIds.length; i++) {
        let visible = true
        if (!showSelectedLayers && state.checkedLayerIds.includes(layerIds[i])) {
          // 两个视图都加所有图层，只是设置图层的显示与不显示，确保两边视图的坐标系参数一致，保证缩放的一致性
          visible = false
        }
        // 如果卷帘视图中存在图层，则只需要设置图层的显示隐藏
        const compareLayer = compareMap.findLayerById(layerIds[i])
        if (compareLayer) {
          compareLayer.visible = visible
          // 确保参与卷帘图层的显示顺序与图层选择顺序一致
          compareMap.reorder(compareLayer, i)
        } else {
          // 修改说明，目前js层无法完整clone layer的每个属性，因此改成notLoade重新请求
          const orignLayer = map.findLayerById(layerIds[i])
          const layer = orignLayer.clone()
          layer.loadStatus = LoadStatus.notLoaded
          layer.loaded = false
          layer.visible = visible
          layers.push(layer)
        }
      }
      // 添加图层
      if (layers && layers.length > 0) {
        compareMap.addMany(layers)
        layers[layers.length - 1].on(LayerEventType.layerViewCreated, () => {
          if (isFirstMap) {
            firstMapLastLayerLoaded = true
          } else {
            secondMapLastLayerLoaded = true
          }
          if (firstMapLastLayerLoaded && secondMapLastLayerLoaded) {
            // 初始化卷帘的时候，需先确保两边的mapView已初始化(至少都加了一个图层，确保两边坐标系信息一致)，
            // 这里是等最后一个图层加载完成后再去初始化卷帘组件
            _initCompareView()
          }
        })
      }
    }
  }

  /**
   * @description 获取指定Id图层集合的最大范围
   * @returns
   */
  function _getLayersExtent(layerIds) {
    let tempXmin = undefined
    let tempYmin = undefined
    let tempXmax = undefined
    let tempYmax = undefined
    for (let i = 0; i < layerIds.length; i++) {
      const layer = map.findLayerById(layerIds[i])
      const { xmin, ymin, xmax, ymax } = layer.extent
      if (tempXmin == undefined || tempXmin > xmin) {
        tempXmin = xmin
      }
      if (tempXmax == undefined || tempXmax < xmax) {
        tempXmax = xmax
      }
      if (tempYmin == undefined || tempYmin > ymin) {
        tempYmin = ymin
      }
      if (tempYmax == undefined || tempYmax < ymax) {
        tempYmax = ymax
      }
    }
    return new Extent({ xmin: tempXmin, xmax: tempXmax, ymin: tempYmin, ymax: tempYmax })
  }

  /**
   * @description 初始化卷帘视图
   */
  function _initCompareView() {
    clearState()

    if (firstMapView && secondMapView) {
      const parent = compareRef.value
      compareObject = _compare(firstMapView.getInnerView(), secondMapView.getInnerView(), parent, {
        // mousemove: true,
        orientation: state.mode
      })
    }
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

  return {
    ...toRefs(state),
    clearState,
    handleFirstMapViewLoad,
    handleSecondMapViewLoad
  }
}
