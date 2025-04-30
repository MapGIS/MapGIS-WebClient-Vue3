import { onMounted, onUnmounted, shallowRef } from 'vue'
import type { Layer } from '@mapgis/webclient-vue3-common-utils'

export const useLayers = (geoView: any) => {
  const { map } = geoView

  /**
   *  map中的所有图层
   */
  let allLayers = map.layers.items || []
  /**
   *  保留必要属性的图层列表
   */
  const layerList = shallowRef<Layer[]>(_filterLayerList())

  onMounted(() => {
    map.on('map-layer-change', handleLayerChange)
  })

  onUnmounted(() => {
    map.off('map-layer-change', handleLayerChange)
  })

  function handleLayerChange() {
    // 图层改变事件
    allLayers = map.layers.items
    layerList.value = _filterLayerList()
  }

  /**
   * @description 获取所有innerLayers
   */
  function getAllInnerLayers() {
    const innerLayers = []
    allLayers.forEach((layer: Layer) => {
      const innerLayer = geoView.getInnerLayer(layer)
      innerLayers.push(innerLayer)
    })
    return innerLayers
  }

  /**
   * @description  根据layer获取innerLayer
   */
  function getInnerLayer(layer: Layer) {
    return geoView.getInnerLayer(layer)
  }

  /**
   * @description  根据layerId获取Layer
   */
  function getLayerById(id: string | number) {
    return map.findLayerById(id)
  }

  /**
   * @description 筛选出必要属性的图层
   */
  function _filterLayerList() {
    return allLayers.map((layer: Layer) => ({
      id: layer.id,
      url: layer.url,
      type: layer.type,
      title: layer.title
    }))
  }

  return { layerList, allLayers, getAllInnerLayers, getLayerById, getInnerLayer }
}
