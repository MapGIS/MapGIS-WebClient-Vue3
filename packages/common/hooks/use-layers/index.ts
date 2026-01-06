import { onMounted, onUnmounted, shallowRef } from 'vue'
import { isScene } from '@mapgis/webclient-vue3-common-utils'
import type { Layer } from '@mapgis/webclient-vue3-common-utils'
import { LayerEventType } from '@mapgis/webclient-common'

export const useLayers = (view: any) => {
  const { map } = view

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
    view.on(LayerEventType.layerViewRemove, handleLayerCreateOrRemove)
    // 监听图层更新事件
    view.on(LayerEventType.layerUpdate, handleLayerUpdate)
    // 监听图层视图创建完毕事件
    view.on(LayerEventType.layerViewCreated, handleLayerCreateOrRemove)
  })

  onUnmounted(() => {
    view.off(LayerEventType.layerViewRemove, handleLayerCreateOrRemove)
    view.off(LayerEventType.layerUpdate, handleLayerUpdate)
    view.off(LayerEventType.layerViewCreated, handleLayerCreateOrRemove)
  })

  function handleLayerChange() {
    // 图层改变事件
    allLayers = map.layers.items
    layerList.value = _filterLayerList()
  }

  function handleLayerCreateOrRemove(e) {
    const { sourceTarget } = e

    // view.overlays记录临时创建图层，如草图编辑中的graphicLayer，不被图层管理组件进行管理
    // 由临时图层创建产生的事件不触发更新事件
    const eventInOverlays = _checkSourceTargetInOverlays(sourceTarget)
    if (!eventInOverlays) {
      handleLayerChange()
    }
  }

  function handleLayerUpdate(e) {
    const { layer, sourceTarget, updateContent } = e

    let updateLayer

    // 包含子图层属性更新和图层属性更新
    if (Array.isArray(updateContent)) {
      for (let i = 0; i < updateContent.length; i++) {
        // 由临时图层创建产生的更新事件不触发更新
        if (!_checkSourceTargetInOverlays(sourceTarget)) {
          const updateDetail = updateContent[i]

          const { name, type } = updateDetail

          // 判断是子图层属性更新还是图层属性更新
          if (type === 'sublayer-update-content') {
            // 子图层属性更新
            // 父图层处于隐藏状态下子图层的显示隐藏不再触发更新
            if (name === 'visible' && layer.visible) {
              updateLayer = true
            }
          } else {
            // 图层属性更新
            if (name === 'visible') {
              updateLayer = true
            }
          }
        }
      }
    }

    if (updateLayer) {
      handleLayerChange()
    }
  }

  /**
   * @description 获取所有innerLayers
   */
  function getAllInnerLayers() {
    const innerLayers = []
    allLayers.forEach((layer: Layer) => {
      const innerLayer = view.getInnerLayer(layer)
      innerLayers.push(innerLayer)
    })
    return innerLayers
  }

  /**
   * @description  根据layer获取innerLayer
   */
  function getInnerLayer(layer: Layer) {
    return view.getInnerLayer(layer)
  }

  /**
   * @description  根据父级layer和子layerId获取innerLayer
   */
  function getInnerLayerByParent(layer: Layer, id: string) {
    return view.getInnerLayer(layer, id)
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
   * view监听事件触发对象是否为overlays临时图层
   * @param sourceTarget view监听事件中的sourceTarget参数
   * @returns 是否为overlays临时图层触发
   */
  function _checkSourceTargetInOverlays(sourceTarget) {
    if (view.overlays === sourceTarget) {
      return true
    }

    if (sourceTarget.parent) {
      return _checkSourceTargetInOverlays(sourceTarget.parent)
    } else {
      return false
    }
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
