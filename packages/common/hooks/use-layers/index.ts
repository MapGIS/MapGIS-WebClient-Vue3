import { onMounted, onUnmounted, shallowRef } from 'vue'
import { isScene } from '@mapgis/webclient-vue3-common-utils'
import type { Layer } from '@mapgis/webclient-vue3-common-utils'
import { LayerEventType } from '@mapgis/webclient-common'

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
    // 监听图层删除完毕事件
    geoView.on(LayerEventType.layerViewRemove, handleLayerChange)
    // 监听图层视图创建完毕事件
    geoView.on(LayerEventType.layerViewCreated, handleLayerChange)
  })

  onUnmounted(() => {
    geoView.off(LayerEventType.layerViewRemove, handleLayerChange)
    geoView.off(LayerEventType.layerViewCreated, handleLayerChange)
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
   * @description  根据父级layer和子layerId获取innerLayer
   */
  function getInnerLayerByParent(layer: Layer, id: string) {
    return geoView.getInnerLayer(layer, id)
  }

  /**
   * @description  根据layerId获取Layer
   */
  function getLayerById(id: string | number) {
    return map.findLayerById(id)
  }

  /**
   * @description  新增layer
   */
  function addLayer(layer: Layer) {
    map.add(layer)
  }

  /**
   * @description  根据id删除layer
   */
  function removeLayerById(id: string) {
    const findLayer = getLayerById(id)
    if (findLayer) {
      map.remove(findLayer)
    }
  }

  /**
   * @description  根据layer和子图层id获取子图层
   */
  function getSubLayerById(layer: Layer, id: string | number) {
    return layer.findSublayerById(id)
  }

  /**
   * @description 筛选出必要属性的图层
   */
  function _filterLayerList() {
    const pickKeys = ['id', 'url', 'type', 'title', 'visible']
    return _recurseLayers(allLayers, pickKeys)

    // 递归筛选属性
    function _recurseLayers(layers: Layer[], keys: string[]): Layer[] {
      return layers.map<Layer>((layer: Layer) => {
        const pickedLayer = {} as Layer
        for (const key of keys) {
          if (key in layer) {
            pickedLayer[key] = layer[key]
          }
        }

        let sublayers
        if (isScene(layer.type)) {
          sublayers = layer.activeScene?.sublayers?.items
        } else {
          sublayers = layer.sublayers?.items
        }

        if (sublayers?.length) {
          pickedLayer.sublayers = _recurseLayers(sublayers, keys)
        }
        return pickedLayer
      })
    }
  }

  return {
    layerList,
    allLayers,
    addLayer,
    removeLayerById,
    handleLayerChange,
    getAllInnerLayers,
    getLayerById,
    getInnerLayer,
    getSubLayerById,
    getInnerLayerByParent
  }
}
