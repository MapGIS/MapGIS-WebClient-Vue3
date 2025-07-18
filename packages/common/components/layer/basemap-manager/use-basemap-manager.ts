import { computed, onMounted, reactive, toRaw, toRefs, watch } from 'vue'
import type { SetupContext } from 'vue'
import type { BasemapManagerProps, BasemapManagerEmits } from './types'
import { emptyImage } from '@mapgis/webclient-vue3-ui-utils'
import { useView } from '@mapgis/webclient-vue3-common-hooks'
import { cloneDeep } from 'lodash-es'

export const useBasemapManager = (props: BasemapManagerProps, emit: SetupContext<BasemapManagerEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { zondy, map } = useView()

  const { LayerType } = zondy.enum
  const {
    ArcGISMapImageLayer,
    ArcGISTileLayer,
    Cesium3DTilesCacheLayer,
    IGSFeatureLayer,
    IGSMapImageLayer,
    IGSSceneLayer,
    IGSTileLayer,
    IGSVectorTileLayer,
    M3DModelCacheLayer,
    TerrainCacheLayer,
    GeoJSONLayer,
    WFSLayer,
    WMSLayer,
    WMTSLayer,
    WebTileLayer
  } = zondy.layer

  const state = reactive({
    // 底图列表
    basemapList: props.basemapList,
    // 索引底图id
    indexBasemapId: props.indexBasemapId,
    // 是否为单底图模式
    singleMode: props.singleMode,
    // 是否显示底图
    show: props.show,
    // 当前添加底图的空间坐标参考系
    wkid: undefined
  })

  // 底图列表与当前添加底图的对应关系（一个底图结构中可能包含多个底图）
  let currentLoadBasemapListRelation = {}

  // 是否显示empty
  const showEmptyImage = computed(() => {
    const validBasemap = state.basemapList.filter(basemap => basemap.visible)
    return !validBasemap.length
  })

  watch(
    () => state.show,
    val => {
      handleBasemapShowChange(val)
    }
  )

  watch(
    () => state.wkid,
    val => {
      handleBasemapWkidChange(val)
    }
  )

  onMounted(() => {
    _initBasemapList()
  })

  /**
   * 是否显示底图状态变化事件
   * @param isShow 是否显示底图
   */
  function handleBasemapShowChange(isShow) {
    if (isShow) {
      // 添加底图
      _addSelectedBasemap()
    } else {
      // 全部移除
      map.basemap = undefined
    }
  }

  /**
   * 底图空间坐标参考系变化事件
   * @param wkid 当前底图空间坐标参考系
   */
  function handleBasemapWkidChange(wkid) {
    const { basemapList } = state
    basemapList.forEach(basemap => {
      const { spatialReference } = basemap
      basemap.disabled = wkid ? !(spatialReference.wkid === wkid) : false
    })
  }

  /**
   * 底图列表被点击事件
   * @param basemap 点击添加或移除的底图信息
   */
  function handleBasemapItemClick(basemap) {
    // 如果当前不显示底图则不加载
    if (!state.show) {
      return
    }

    // 如果是跟当前坐标参考系不同的底图则不加载
    if (basemap.disabled) {
      return
    }

    // 空间参考系设置
    if (!state.wkid) {
      state.wkid = basemap.spatialReference?.wkid
    }

    // 如果是单底图模式
    if (state.singleMode) {
      // 重置底图
      _resetBasemap(basemap)
    } else {
      basemap.select = !basemap.select
    }

    // 添加/移除底图
    if (basemap.select) {
      _addBasemap(basemap)
    } else {
      _removeBasemap(basemap)
    }
  }

  /**
   * 获取当前底图列表
   * @returns 底图列表
   */
  function getBasemapList() {
    return toRaw(state.basemapList)
  }

  /**
   * 初始化底图列表
   */
  function _initBasemapList() {
    const { basemapList, show } = state
    // 如果不显示底图则不加载
    if (!show) {
      return
    }
    // 找到需要加载的底图
    const initLoadBasemapList = basemapList.filter(basemap => basemap.select && basemap.visible)
    // 将构建需要添加到地图上的底图图层
    initLoadBasemapList.forEach(basemap => {
      // 设置空间坐标参考系
      if (!state.wkid) {
        state.wkid = basemap.spatialReference?.wkid
      }
      _addBasemap(basemap, false)
    })
    // 添加底图
    _addSelectedBasemap()
  }

  /**
   * 添加底图
   * @param basemap 底图信息
   * @param isToMap 是否将底图添加到地图上
   */
  function _addBasemap(basemap, isToMap = true) {
    const { children } = basemap
    // 记录当前底图需要加载的图层
    const basemapList = []
    if (children) {
      children.forEach(item => {
        const layer = _generateLayer(item)
        basemapList.push(layer)
      })
    }

    // 将当前图层需要加载的图层进行记录
    currentLoadBasemapListRelation[basemap.id] = basemapList

    if (isToMap) {
      // 添加底图
      _addSelectedBasemap()
    }
  }

  /**
   * 重置底图
   * @param currentBasemap 当前选中的底图
   */
  function _resetBasemap(currentBasemap) {
    const { basemapList } = state
    // 将basemapList中的勾选状态还原
    basemapList.forEach(basemap => {
      // 当前点击的底图状态由加载->取消加载或者取消加载->加载 其他底图直接取消加载
      if (basemap.id === currentBasemap.id) {
        basemap.select = !basemap.select
      } else {
        basemap.select = false
      }
    })
    // 清除currentLoadBasemapListRelation
    currentLoadBasemapListRelation = {}
  }

  /**
   * 将所有选中的底图进行添加
   */
  function _addSelectedBasemap() {
    const { Basemap, Collection } = zondy
    // 获取需要加载的图层
    const loadLayers = _getLoadLayers()

    // 先移除底图
    map.basemap = undefined

    if (loadLayers.length > 0) {
      // 构造basemap对象
      const basemapObj = new Basemap({
        baseLayers: new Collection(loadLayers)
      })

      map.basemap = basemapObj
    } else {
      // 没有加载的图层表明当前无勾选，此时置空wkid
      state.wkid = undefined
    }
  }

  /**
   * 移除底图
   * @param basemap 底图信息
   */
  function _removeBasemap(basemap) {
    // 移除currentLoadBasemapListRelation中记录的对应底图信息
    delete currentLoadBasemapListRelation[basemap.id]

    // 移除指定的底图后，对剩下的选择的底图重新进行添加
    _addSelectedBasemap()
  }

  /**
   * 生成layer对象
   * @param data 生成layer对象所需的基本信息
   * @returns layer对象
   */
  function _generateLayer(data) {
    // 克隆一份数据，直接传入构造的图层对象中，其中多余的参数在构造图层对象时不会被解析
    const options = cloneDeep(data)
    // 根据type类型生成layer对象
    const { type } = options
    let layer

    switch (type) {
      case LayerType.ArcGISMapImage:
        layer = new ArcGISMapImageLayer(options)
        break
      case LayerType.ArcGISTile:
        layer = new ArcGISTileLayer(options)
        break
      case LayerType.IGSFeature:
        layer = new IGSFeatureLayer(options)
        break
      case LayerType.IGSMapImage:
        layer = new IGSMapImageLayer(options)
        break
      case LayerType.IGSScene:
        layer = new IGSSceneLayer(options)
        break
      case LayerType.IGSTile:
        layer = new IGSTileLayer(options)
        break
      case LayerType.IGSVectorTile:
        layer = new IGSVectorTileLayer(options)
        break
      case LayerType.M3DModelCache:
        layer = new M3DModelCacheLayer(options)
        break
      case LayerType.WFS:
        layer = new WFSLayer(options)
        break
      case LayerType.WMS:
        layer = new WMSLayer(options)
        break
      case LayerType.WMTS:
        layer = new WMTSLayer(options)
        break
      case LayerType.webTile:
        layer = new WebTileLayer(options)
        break
      case LayerType.GeoJSON:
        layer = new GeoJSONLayer(options)
        break
      case LayerType.terrain:
        layer = new TerrainCacheLayer(options)
        break
      case LayerType.cesium3DTilesModelCache:
        layer = new Cesium3DTilesCacheLayer(options)
        break
      default:
        break
    }
    return layer
  }

  /**
   * 获取需要加载的图层
   * @returns layer对象数组
   */
  function _getLoadLayers() {
    const { indexBasemapId } = state
    let layers = []

    Object.keys(currentLoadBasemapListRelation).forEach(item => {
      if (indexBasemapId !== item) {
        currentLoadBasemapListRelation[item].forEach(layer => {
          layers.push(layer)
        })
      }
    })

    // 索引底图需要放在底图最上面，所以需要放在数组最后
    const indexBasemapList = currentLoadBasemapListRelation[indexBasemapId]
    if (indexBasemapList) {
      layers = [...layers, ...indexBasemapList]
    }

    return layers
  }

  return { ...toRefs(state), showEmptyImage, emptyImage, handleBasemapItemClick, getBasemapList }
}
