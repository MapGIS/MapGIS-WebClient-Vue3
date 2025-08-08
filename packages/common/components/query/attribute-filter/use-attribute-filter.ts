import { computed, onDeactivated, onMounted, onUnmounted, reactive, toRefs, watch, watchEffect } from 'vue'
import type { SetupContext } from 'vue'
import type { AttributeFilterProps, AttributeFilterEmits } from './types'
import { useView, useQueryResult } from '@mapgis/webclient-vue3-common-hooks'
import type { LayerService } from '@mapgis/webclient-vue3-common-utils'
import { findLayerByIdAsync, isSublayer, createLayerService } from '@mapgis/webclient-vue3-common-utils'
import { uuid } from '@mapgis/webclient-vue3-ui-utils'
export const useAttributeFilter = (
  props: AttributeFilterProps,
  emit: SetupContext<AttributeFilterEmits>['emit'],
  layerSelectRef
) => {
  const { zondy, map } = useView()
  const {
    queryResult,
    attributeTableContainerElement,
    tryOpenAttributeTable,
    getAttributeTableMaxHeight,
    destroyAttributeTable
  } = useQueryResult(props)

  const { LayerType, SubLayerType } = zondy.enum

  const state = reactive({
    // 选择的图层ID
    selectedLayerId: '',
    // 图层ID
    layerId: props.layerId,
    // 子图层ID
    sublayerId: props.sublayerId,
    // 属性过滤条件
    attributeFilter: props.attributeFilter,
    // 返回的字段列表
    fieldList: props.fieldList,
    // 当前进行属性过滤的图层
    attributeFilterLayer: null,
    // 图层类型列表
    layerTypes: [LayerType.ArcGISMapImage, LayerType.IGSMapImage, LayerType.IGSFeature],
    // 子图层类型列表
    sublayerTypes: [SubLayerType.ArcGISMapImageSub, SubLayerType.IGSMapImageSub],
    // 构建查询参数
    layerParams: null,
    // 构建的其他查询选项
    queryOtherOptions: null,
    // 当前进行属性过滤的图层属性字段信息
    fieldData: [],
    // 表达式列表匹配符
    itemsOper: 'AND',
    // 表达式列表
    filterItems: [],
    // 表达式集合匹配符号
    groupOper: 'AND',
    // 表达式集合列表
    filterGroups: [],
    // 过滤器查询字符串
    conditions: ''
  })

  // 图层服务
  let layerService: LayerService

  // 默认表达式列表
  const defaultFilterItem = {
    condition: '',
    firstField: undefined,
    operValue: '=',
    secondField: '',
    secondFieldBetweent: ['', ''],
    valueType: 'value'
  }

  // 属性查询的图层名
  const attributeFilterLayerTitlePair = computed(() => {
    const { attributeFilterLayer } = state

    if (attributeFilterLayer) {
      if (isSublayer(attributeFilterLayer, zondy)) {
        return {
          title: attributeFilterLayer.title,
          tip: `${attributeFilterLayer.layer.title}/${attributeFilterLayer.title}`
        }
      } else {
        return {
          title: attributeFilterLayer.title,
          tip: attributeFilterLayer.title
        }
      }
    }

    return null
  })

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
      state.attributeFilterLayer = props.layer
      _init()
    }
  )

  watchEffect(async () => {
    const { attributeFilterLayer } = state

    // 清除上一次的记录
    _clearLastRecord()

    if (!attributeFilterLayer) {
      return
    }

    // 图层服务创建
    layerService = createLayerService(attributeFilterLayer)

    // 获取字段信息
    state.fieldData = await layerService.getFields()
  })

  // 组件加载完毕事件
  onMounted(() => {
    _init()
  })

  onUnmounted(() => {
    clear()
  })

  onDeactivated(() => {
    clear()
  })

  /**
   * 清除
   */
  function clear() {
    handleClearAttributeFilterClick()
  }

  /**
   * 图层选择器change事件
   */
  function handleLayerSelectChange() {
    state.attributeFilterLayer = layerSelectRef.value.getSelectLayers()[0]
    _init()
  }
  /**
   * 添加过滤条件表达式
   */
  function handleFilterItemAdd() {
    state.filterItems.push({
      id: uuid(),
      ...defaultFilterItem
    })
  }

  /**
   * 查询表达式变化事件
   * @param val 表达式变化后的值
   * @param index 表达式表达式下标
   */
  function handleQueryExpressionChange(val, index) {
    state.filterItems[index].condition = val
    _getAttributeFilterConditions()
  }

  /**
   * 查询表达式移除事件
   * @param index 表达式下标
   */
  function handleQueryExpressionRemove(index) {
    state.filterItems.splice(index, 1)
    _getAttributeFilterConditions()
  }

  /**
   *添加过滤集合表达式
   *
   */
  function handleFilterGroupAdd() {
    state.filterGroups.push({
      id: uuid(),
      groupItemOper: 'AND',
      filterItems: [
        {
          id: uuid(),
          ...defaultFilterItem
        },
        {
          id: uuid(),
          ...defaultFilterItem
        }
      ]
    })
    _getAttributeFilterConditions()
  }

  /**
   * 表达式集合匹配符号变化事件
   * @param val 表达式集合匹配符号值
   * @param index 表达式集合下标
   */
  function handleGroupItemOperChange(val, index) {
    state.filterGroups[index].groupItemOper = val
    _getAttributeFilterConditions()
  }

  /**
   * 表达式集合移除事件
   * @param index 表达式集合下标
   */
  function handleRemoveGroup(index) {
    state.filterGroups.splice(index, 1)
    _getAttributeFilterConditions()
  }

  /**
   * 表达式集合添加表达式列表事件
   * @param index 表达式集合下标
   */
  function handleAddGroupItem(index) {
    state.filterGroups[index].filterItems.push({
      id: uuid(),
      ...defaultFilterItem
    })
    _getAttributeFilterConditions()
  }

  /**
   * 表达式集合变化事件
   * @param index 表达式集合下标
   */
  function handleFilterGroupChange() {
    _getAttributeFilterConditions()
  }

  /**
   * 移除表达式集合中的列表
   * @param itemIndex 表达式集合下标
   * @param index 表达式集合列表下标
   */
  function handleRemoveGroupItem(itemIndex, index) {
    state.filterGroups[index].filterItems.splice(itemIndex, 1)
    _getAttributeFilterConditions()
  }

  /**
   * 应用查询条件进行查询
   */
  function handleAttributeQueryClick() {
    const { attributeFilterLayer, fieldList, conditions } = state

    // 构建查询对象
    state.layerParams = {
      layer: attributeFilterLayer,
      attributeFilter: conditions,
      fieldList
    }

    state.queryOtherOptions = {}

    emit('queryParamsChange', { queryLayer: state.layerParams, options: state.queryOtherOptions })

    tryOpenAttributeTable()
  }

  /**
   * 清除查询条件
   */
  function handleClearAttributeFilterClick() {
    state.conditions = ''
    destroyAttributeTable()
    emit('clear')
  }

  /**
   * 根据传入的layerId、sublayerId和layer来构造组件的必要参数，组件加载完毕或者layerId等发生变化都会触发该方法
   */
  function _init() {
    // 如果有layer对象则直接使用
    if (!state.attributeFilterLayer) {
      findLayerByIdAsync({
        layerId: props.layerId,
        sublayerId: props.sublayerId,
        map,
        callback: layer => {
          state.attributeFilterLayer = layer
        }
      })
    }
  }

  /**
   * 获取表达式查询条件
   */
  function _getAttributeFilterConditions() {
    const groupsLength = state.filterGroups.length

    let itemsStr = ''
    itemsStr = _getFilterItemsConditions(state.filterItems, state.itemsOper)

    let groupStr = ''
    if (groupsLength === 1) {
      groupStr = _getFilterItemsConditions(state.filterGroups[0].filterItems, state.filterGroups[0].groupItemOper)
    } else if (groupsLength > 1) {
      groupStr = state.filterGroups
        .map(group => {
          return _getFilterItemsConditions(group.filterItems, group.groupItemOper)
        })
        .join(` ${state.groupOper} `)
    }
    if (itemsStr !== '' && groupStr !== '') {
      state.conditions = [itemsStr, groupStr].join(` ${state.groupOper} `)
    } else if (itemsStr !== '' && groupStr === '') {
      state.conditions = itemsStr
    } else if (itemsStr === '' && groupStr !== '') {
      state.conditions = groupStr
    }
  }

  /**
   * 获取表达式列表查询条件
   * @param filterItems 表达式列表
   * @param oper 表达式连接符
   */
  function _getFilterItemsConditions(filterItems, oper) {
    const itemsLength = filterItems.length
    let itemsStr = ''
    if (itemsLength === 1) {
      itemsStr = filterItems[0].condition
    } else if (itemsLength > 0) {
      itemsStr = filterItems
        .map(item => item.condition)
        .filter(item => !!item)
        .join(` ${oper} `)
    }
    return itemsStr
  }

  /**
   * 清除上一次queryServer
   */
  function _clearLastRecord() {
    layerService = null
  }

  return {
    ...toRefs(state),
    attributeFilterLayerTitlePair,
    showLayerSelect,
    queryResult,
    attributeTableContainerElement,
    handleLayerSelectChange,
    handleFilterItemAdd,
    handleQueryExpressionChange,
    handleQueryExpressionRemove,
    handleFilterGroupAdd,
    handleGroupItemOperChange,
    handleRemoveGroup,
    handleAddGroupItem,
    handleFilterGroupChange,
    handleRemoveGroupItem,
    handleAttributeQueryClick,
    handleClearAttributeFilterClick,
    getAttributeTableMaxHeight,
    destroyAttributeTable,
    clear
  }
}
