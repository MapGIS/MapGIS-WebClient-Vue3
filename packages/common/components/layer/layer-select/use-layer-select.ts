import { computed, watch } from 'vue'
import type { SetupContext } from 'vue'
import type { LayerSelectProps, LayerSelectEmits } from './types'
import { useView, useLayers } from '@mapgis/webclient-vue3-common-hooks'
import type { Layer } from '@mapgis/webclient-vue3-common-utils'
import { cloneDeep } from 'lodash-es'

export const useLayerSelect = (props: LayerSelectProps, emit: SetupContext<LayerSelectEmits>['emit']) => {
  const { viewState } = useView()
  const { layerList, getInnerLayer, getLayerById, getInnerLayerByParent, getSubLayerById, handleLayerChange } =
    useLayers(viewState.view)

  // 选中的图层id列表,数组格式
  let checkedLayerIdsArray = []

  // 树形选择器展示的图层列表
  const treeLayers = computed(() => {
    // 防止layerList被引用更改
    const layerListClone = cloneDeep(layerList.value)
    const filterLayers = _getTreeLayers(
      layerListClone,
      props.layerTypes,
      props.sublayerTypes,
      props.filterLayerCallBack
    )

    return _transformTreeLayers(filterLayers)
  })

  watch(() => treeLayers.value.length, _handleLayerLengthChange)

  function onChange(value: string | string[], label, extra) {
    checkedLayerIdsArray = Array.isArray(value) ? value : [value]

    emit('update:value', value)
    emit('change', value, label, extra)
  }

  /**
   * 主动更新图层列表, 刷新图层列表
   */
  function updateLayers() {
    handleLayerChange()
  }

  /**
   * 获取选中的节点的innerLayers
   */
  function getSelectInnerLayers() {
    return _collectSelectedLayers<Layer>(treeLayers.value, checkedLayerIdsArray, _getInnerLayerByRootId)
  }

  /**
   * 获取未选中的节点的innerLayers
   */
  function getUnSelectInnerLayers() {
    return _collectSelectedLayers<Layer>(treeLayers.value, checkedLayerIdsArray, _getInnerLayerByRootId, true)
  }

  /**
   * 处理树数据：生成唯一key
   */
  function _transformTreeLayers(treeLayers: Layer[], parentKey = '') {
    return treeLayers.map(layer => {
      const key = parentKey ? `${parentKey}-${layer.id}` : `${layer.id}`

      if (layer.sublayers?.length) {
        layer.sublayers = _transformTreeLayers(layer.sublayers, key)
      }

      return {
        ...layer,
        key
      }
    })
  }

  /**
   * @description 获取InnerLayer
   * @param rootId 一级父节点layerid
   * @param id 自身layerid
   * @returns innerlayer
   */
  function _getInnerLayerByRootId(rootId: string, id: string) {
    const layer = getLayerById(rootId)
    let innerLayer

    if (rootId === id) {
      innerLayer = getInnerLayer(layer)
    } else {
      innerLayer = getInnerLayerByParent(layer, id)
      if (Array.isArray(innerLayer)) {
        innerLayer = innerLayer[0]
      }
    }
    return innerLayer
  }

  /**
   * 获取选中的节点的Layers
   */
  function getSelectLayers() {
    return _collectSelectedLayers(treeLayers.value, checkedLayerIdsArray, _getLayerByRootId)
  }

  /**
   * 获取所有节点的layers
   */
  function getAllLayers() {
    return _collectAllLayers(treeLayers.value, _getLayerByRootId)
  }

  /**
   * @description 获取Layer
   * @param rootId 一级父节点layerid
   * @param id 自身layerid
   * @returns layer
   */
  function _getLayerByRootId(rootId: string, id: string) {
    const layer = getLayerById(rootId)

    if (rootId === id) {
      return layer
    }

    return getSubLayerById(layer, id)
  }

  /**
   * @description 递归筛选图层类型
   * @param layers 要筛选类型的图层
   * @param layerTypes 要筛选的图层类型
   * @param sublayerTypes 要筛选的子图层类型
   * @param filterLayerCallBack 自定义的筛选函数，可以筛选特定需求的图层，比如版本要求是M3D 2.0 等等
   * @returns 符合类型的图层列表
   */
  function _getTreeLayers(
    layers: Layer[],
    layerTypes: string[],
    sublayerTypes: string[],
    filterLayerCallBack,
    level = 1,
    rootId?: string
  ): Layer[] {
    return layers.filter((layer: Layer) => {
      const parentLayerId = rootId ?? layer.id
      const hasSublayers = layer.sublayers?.length

      if (hasSublayers) {
        if (!props.multiple) {
          layer.selectable = false
        }

        layer.sublayers = _getTreeLayers(
          layer.sublayers,
          layerTypes,
          sublayerTypes,
          filterLayerCallBack,
          level + 1,
          parentLayerId
        )
      }

      if (level > 1) {
        // 说明是场景图层的子图层
        return layer.visible && sublayerTypes.includes(layer.type) && filterLayerCallBack(parentLayerId, layer.id)
      }

      let allowedLayer

      if (props.checkStrictly) {
        // 如果图层有sublayers，过滤后必须有子图层才显示此图层
        allowedLayer = !hasSublayers ? layerTypes.includes(layer.type) : layer.sublayers?.length
      } else {
        // 图层类型是允许的或者有子图层
        allowedLayer = layerTypes.includes(layer.type) || layer.sublayers?.length
      }

      return layer.visible && allowedLayer && (layer.sublayers?.length ? true : filterLayerCallBack(parentLayerId))
    })
  }

  /**
   * @description 递归处理子节点的工具函数
   * @param tree 图层列表
   * @param selectedIds 选中的id
   * @param fn 回调函数，实际处理子节点的函数
   * @param isReverse 是否是反选（处理未被选中的节点）
   * @param rootId 第一级父节点id
   * @returns 回调函数返回值
   */
  function _collectSelectedLayers<T>(
    tree: Layer[],
    selectedIds: Array<string>,
    fn: (rootParentId: string, selectedId: string) => T,
    isReverse = false,
    rootId?: string
  ): T[] {
    const result: T[] = []

    for (const node of tree) {
      const currentRootId = rootId ?? node.id

      const hasSublayers = node.sublayers?.length

      if (hasSublayers) {
        result.push(..._collectSelectedLayers(node.sublayers, selectedIds, fn, isReverse, currentRootId))
      }

      if (selectedIds.includes(node.key) === !isReverse && !hasSublayers) {
        result.push(fn(currentRootId, node.id))
      }
    }
    return result
  }

  /**
   * @description 递归处理子节点的工具函数
   * @param tree 图层列表
   * @param fn 回调函数，实际处理子节点的函数
   * @param rootId 第一级父节点id
   * @returns 回调函数返回值
   */
  function _collectAllLayers<T>(
    tree: Layer[],
    fn: (rootParentId: string, selectedId: string) => T,
    rootId?: string
  ): T[] {
    const result: T[] = []

    for (const node of tree) {
      const currentRootId = rootId ?? node.id

      if (node.sublayers?.length) {
        result.push(..._collectAllLayers(node.sublayers, fn, currentRootId))
      }

      result.push(fn(currentRootId, node.id))
    }
    return result
  }

  /**
   * 图层列表长度发生改变的时候，当前选中的节点需要同步改变，即删掉图层列表中不存在的节点
   */
  function _handleLayerLengthChange() {
    checkedLayerIdsArray = _getSelectedLayerKeys(treeLayers.value, checkedLayerIdsArray)

    const val: string | string[] = props.multiple ? checkedLayerIdsArray : checkedLayerIdsArray[0] || ''
    emit('update:value', val)
  }

  /**
   * 获取选中图层的key
   */
  function _getSelectedLayerKeys(tree: Layer[], selectedIds: Array<string>): string[] {
    const result: string[] = []

    for (const node of tree) {
      const hasSublayers = node.sublayers?.length

      if (hasSublayers) {
        result.push(..._getSelectedLayerKeys(node.sublayers, selectedIds))
      } else if (selectedIds.includes(node.key)) {
        result.push(node.key)
      }
    }
    return result
  }

  /**
   * 获取全部节点的key值
   */
  function _getAllNodeKeys(tree: Layer[]) {
    const result = []
    const traverse = nodes => {
      nodes.forEach(node => {
        if (node.sublayers && node.sublayers.length > 0) {
          traverse(node.sublayers)
        } else {
          result.push(node.key)
        }
      })
    }

    traverse(tree)

    return result
  }

  /**
   * 获取未选中图层的Id集合
   */
  function getUnselectedLayerIds() {
    const unCheckedLayerIds = _collectSelectedLayers<string>(
      treeLayers.value,
      checkedLayerIdsArray,
      (_, id: string) => id,
      true
    )

    const val: string[] = unCheckedLayerIds ? unCheckedLayerIds : []
    return val
  }

  /**
   * 点击/取消全选按钮
   */
  function toggleCheckAll({ target }) {
    if (target.checked) {
      // 选中全部节点
      checkedLayerIdsArray = _getAllNodeKeys(treeLayers.value)
    } else {
      checkedLayerIdsArray = []
    }

    emit('update:value', checkedLayerIdsArray)
  }

  return {
    treeLayers,
    getSelectInnerLayers,
    getUnSelectInnerLayers,
    getSelectLayers,
    getAllLayers,
    onChange,
    updateLayers,
    getUnselectedLayerIds,
    toggleCheckAll
  }
}
