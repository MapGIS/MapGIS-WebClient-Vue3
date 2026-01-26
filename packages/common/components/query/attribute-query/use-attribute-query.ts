import {
  computed,
  onMounted,
  reactive,
  toRefs,
  watch,
  watchEffect,
  onUnmounted,
  onDeactivated,
  shallowRef,
  shallowReactive
} from 'vue'
import type { SetupContext, ShallowReactive, ToRefs } from 'vue'
import type { AttributeQueryProps, AttributeQueryEmits } from './types'
import {
  defaultQueryAttributeTableExpandedStyle,
  defaultQueryAttributeTableCollapsedStyle
} from '../feature-query/types'
import type { QueryLayerParams, QueryOtherOptions } from '../feature-query/types'
import { useView, useQueryResult } from '@mapgis/webclient-vue3-common-hooks'
import type { LayerService } from '@mapgis/webclient-vue3-common-utils'
import { findLayerByIdAsync, isSublayer, createLayerService } from '@mapgis/webclient-vue3-common-utils'

export const useAttributeQuery = (
  props: AttributeQueryProps,
  emit: SetupContext<AttributeQueryEmits>['emit'],
  layerSelectRef
) => {
  const { zondy, map } = useView()
  const {
    queryResult,
    attributeTableContainerElement,
    tryOpenAttributeTable,
    getAttributeTableMaxHeight,
    destroyAttributeTable,
    updateAttributeTableStyle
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
    // 要素id过滤条件
    featureIds: props.featureIds,
    // 是否显示属性过滤条件构造器
    showAttributeFilterBuilder: false,
    // 属性值查询数量
    fieldValueCount: 300,
    // 字段信息表格数据
    fieldTableData: [],
    // 属性值表格数据
    fieldValueTableData: [],
    // 图层类型列表
    layerTypes: [LayerType.ArcGISMapImage, LayerType.IGSMapImage, LayerType.IGSFeature],
    // 子图层类型列表
    sublayerTypes: [SubLayerType.ArcGISMapImageSub, SubLayerType.IGSMapImageSub],
    // 属性表组件是否收起
    attributeTableCollapsed: false,
    // 要素id可选值
    valueOptions: [],
    // 查询类型
    searchType: 'condition'
  })

  // 显式声明shallowState的类型
  interface AttributeQueryShallowState {
    layerParams: QueryLayerParams | null
    queryOtherOptions: QueryOtherOptions | null
  }

  const shallowState: ShallowReactive<AttributeQueryShallowState> = shallowReactive({
    // 构建查询参数
    layerParams: null,
    // 构建的其他查询选项
    queryOtherOptions: null
  })

  // 当前进行属性查询的图层
  const attributeQueryLayer = shallowRef(props.layer)

  // 当前选中的字段信息表格中的行
  let fieldCurrentRow
  // 图层服务
  let layerService: LayerService

  // 字段信息表头
  const feildTableColumn = [
    {
      title: '字段名',
      dataIndex: 'name',
      ellipsis: true,
      key: 'name',
      scopedSlots: { customRender: 'name' }
    },
    {
      title: '类型',
      dataIndex: 'type',
      ellipsis: true,
      key: 'type'
    }
  ]

  // 字段类型对应关系
  const fieldTypeCN = {
    BYTE: '字节数据类型',
    SHORT: '短整型',
    INT: '整型',
    LONG: '长整型',
    FLOAT: '浮点型',
    DOUBLE: '双精度型',
    STRING: '字符串类型',
    BINARY: '二进制类型',
    BOOLEAN: '布尔类型',
    GEOMETRY: '几何类型',
    TIMESTAMP: '时间戳',
    TIME: '时间类型',
    DATE: '日期类型'
  }

  // 运算符
  const symbols = ['+', '-', '*', '/', '=', '%', '>=', '<=', '>', '<', '!=', 'like', 'and', 'or', 'not']

  // 属性值表头
  const fieldValueTableColumn = [
    {
      title: '属性值',
      dataIndex: 'value',
      ellipsis: true,
      key: 'value'
    }
  ]

  // 属性查询的图层名
  const attributeQueryLayerTitlePair = computed(() => {
    if (attributeQueryLayer.value) {
      if (isSublayer(attributeQueryLayer.value, zondy)) {
        return {
          title: attributeQueryLayer.value.title,
          tip: `${attributeQueryLayer.value.layer.title}/${attributeQueryLayer.value.title}`
        }
      } else {
        return {
          title: attributeQueryLayer.value.title,
          tip: attributeQueryLayer.value.title
        }
      }
    }

    return null
  })

  // 当前是否能够进行属性查询
  const attributeQueryEnabled = computed(() => {
    return !!attributeQueryLayer.value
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

  // 是否使用条件查询
  const isConditionSearch = computed(() => {
    return state.searchType === 'condition'
  })

  // 是否使用要素id查询
  const isFeatureIdSearch = computed(() => {
    return state.searchType === 'featureId'
  })

  // 监听layerId、sublayerId的变化
  watch([() => props.layerId, () => props.sublayerId], () => {
    _init()
  })

  // 监听props.layer属性发生变化
  watch(
    () => props.layer,
    () => {
      attributeQueryLayer.value = props.layer
      _init()
    }
  )

  watch(
    () => state.attributeTableCollapsed,
    newVal => {
      updateAttributeTableStyle(
        newVal ? defaultQueryAttributeTableCollapsedStyle : defaultQueryAttributeTableExpandedStyle
      )
    }
  )

  // 监听过滤方式，要素id查询时进行要素请求获取可选择的要素id
  watch(
    () => state.searchType,
    () => {
      if (isFeatureIdSearch.value) {
        _getFeatureIds()
      }
    }
  )

  watchEffect(async () => {
    if (!attributeQueryLayer.value) {
      // 清除上一次的记录
      _clearLastRecord()
      return
    }

    // 清除上一次的记录
    _clearLastRecord()

    // 图层服务创建
    layerService = createLayerService(attributeQueryLayer.value)

    // 获取字段信息
    const fields = await layerService.getFields()

    // 如果是要素id查询则进行要素查询请求
    if (isFeatureIdSearch.value) {
      await _getFeatureIds()
    }

    // 过滤掉fieldTypeCN定义之外的字段
    state.fieldTableData = fields
      .filter(field => fieldTypeCN[field.type.toUpperCase()])
      .map(field => {
        return {
          ...field,
          type: fieldTypeCN[field.type.toUpperCase()]
        }
      })
  })

  // 组件加载完毕事件
  onMounted(() => {
    _init()
  })

  onUnmounted(() => {
    clearState()
  })

  onDeactivated(() => {
    clearState()
  })

  /**
   * 清除状态
   */
  function clearState() {}

  function handleLayerSelectChange() {
    // 切换查询图层时清除查询条件
    state.attributeFilter = undefined
    state.featureIds = []
    attributeQueryLayer.value = layerSelectRef.value.getSelectLayers()[0]
    _init()
  }

  /**
   * 属性查询面板打开/关闭事件
   */
  function handleShowAttributeFilterBuilderChange() {
    state.showAttributeFilterBuilder = !state.showAttributeFilterBuilder
  }

  /**
   * 查询按钮点击事件
   */
  function handleAttributeQueryClick() {
    const { fieldList, attributeFilter, featureIds } = state

    // 构建查询对象
    shallowState.layerParams = {
      layer: attributeQueryLayer.value,
      fieldList
    }

    // 根据当前查询类型传递不同的查询参数
    if (isConditionSearch.value) {
      shallowState.layerParams.attributeFilter = attributeFilter
    } else {
      shallowState.layerParams.featureIds = featureIds
    }

    shallowState.queryOtherOptions = {}

    emit('queryParamsChange', { queryLayer: shallowState.layerParams, options: shallowState.queryOtherOptions })

    state.attributeTableCollapsed = false

    tryOpenAttributeTable()
  }

  /**
   * 字段信息表格点击事件
   * @param row 当前点击的表格行
   */
  function handleClickFieldTable(row) {
    fieldCurrentRow = row
    // 组装sql
    _addSqlStr(row.name)
    // 获取属性值信息
    _getFieldValue()
  }

  /**
   * 运算符号点击事件
   * @param symbol 运算符号
   */
  function handleAddSqlStrClick(symbol) {
    _addSqlStr(symbol)
  }

  /**
   * 获取属性值信息点击事件
   */
  function handleGetFieldValueClick() {
    // 有选中行的情况下才能查询
    if (fieldCurrentRow) {
      // 获取属性值信息
      _getFieldValue()
    }
  }

  /**
   * 属性值表格点击事件
   * @param row 当前点击的表格行
   */
  function handleClickFieldValueTable(row) {
    // 组装sql
    _addSqlStr(row.value)
  }

  /**
   * 查询条件清除按钮点击事件
   */
  function handleClearAttributeFilterClick() {
    state.attributeFilter = ''
  }

  /**
   * 根据传入的layerId、sublayerId和layer来构造组件的必要参数，组件加载完毕或者layerId等发生变化都会触发该方法
   */
  function _init() {
    // 如果有layer对象则直接使用
    if (!attributeQueryLayer.value) {
      findLayerByIdAsync({
        layerId: props.layerId,
        sublayerId: props.sublayerId,
        map,
        callback: layer => {
          attributeQueryLayer.value = layer
        }
      })
    }
  }

  /**
   * 清除上一次fieldCurrentRow、queryServer、options
   */
  function _clearLastRecord() {
    state.fieldTableData = []
    state.fieldValueTableData = []
    fieldCurrentRow = null
    layerService = null
  }

  /**
   * 拼接查询条件中的SQL语句
   * @param str 当前选中的查询参数
   */
  function _addSqlStr(str) {
    let { attributeFilter } = state
    const { DOUBLE, INT, LONG, SHORT, FLOAT } = fieldTypeCN
    const lastFieldType = fieldCurrentRow?.type

    // 是否按照符号处理, %比较特殊m, 是作为值跟在like后面的
    const isSymbol = symbols.includes(str) && str !== '%'
    const connectSymbol = ['>=', '<=', '>', '<', '=', '!=', 'like']
    const numberType = [DOUBLE, INT, LONG, SHORT, FLOAT]

    if (connectSymbol.includes(str)) {
      if (numberType.includes(lastFieldType)) {
        // 是数值类型
        str += ' '
      } else {
        // 非数值类型添加单引号
        str += " ''"
      }
    }

    if (!attributeFilter) {
      attributeFilter = str
    } else if (
      attributeFilter.trim().endsWith("'") && // 单引号结尾
      !isSymbol // 不是符号
    ) {
      // 将值添加到单引号之前
      const arr = attributeFilter.split("'")
      arr[arr.length - 2] += str
      attributeFilter = arr.join("'")
    } else {
      attributeFilter += ` ${str}`
    }

    state.attributeFilter = attributeFilter
  }

  /**
   * 获取属性值信息
   */
  async function _getFieldValue() {
    const { fieldValueCount } = state

    if (layerService) {
      const features = await layerService.queryFeatures({ pageNumber: 1, pageSize: fieldValueCount })

      const { name } = fieldCurrentRow

      if (features) {
        // 过滤掉空属性值的项
        let validValues = features
          .map(feature => {
            return feature.attributes[name]
          })
          .filter(value => value)

        // 去重
        validValues = [...new Set(validValues)]

        state.fieldValueTableData = validValues.map((value, index) => {
          return { value, index }
        })

        return
      }
    }

    state.fieldValueTableData = []
  }

  /**
   * 获取要素id列表
   */
  async function _getFeatureIds() {
    if (!layerService) return

    let featureId
    // 如果是IGS地图服务子图层和IGS要素服务，需要展示FID字段信息
    if ([SubLayerType.IGSMapImageSub, LayerType.IGSFeature].includes(layerService.layer.type)) {
      featureId = 'FID'
    } else {
      // 如果是ArcGIS地图服务子图层，需要展示objectId字段信息
      featureId = 'objectid'
    }

    // objectid和fid通过统计查询无法获取到值，只能通过要素查询获取所有要素进行过滤
    // 如果传入了查询参数则使用查询参数进行查询
    const layerQueryOptions: any = props.layerQueryOptions ? { ...props.layerQueryOptions } : {}
    const total = await layerService.queryFeaturesCount(layerQueryOptions)

    // 查询到总数后直接请求所有数据进字段过滤
    layerQueryOptions.pageSize = total
    // returnIdsOnly属性js层修订后使用
    // layerQueryOptions.returnIdsOnly = true
    const featureSet = await layerService.queryFeatures(layerQueryOptions)

    state.valueOptions = featureSet.map(feature => feature.attributes[featureId])
  }

  return {
    ...toRefs(state),
    ...(toRefs(shallowState) as ToRefs<AttributeQueryShallowState>),
    queryResult,
    attributeTableContainerElement,
    // 下面是普通数据
    feildTableColumn,
    fieldValueTableColumn,
    symbols,
    // 下面是计算属性
    attributeQueryLayerTitlePair,
    attributeQueryEnabled,
    showLayerSelect,
    isConditionSearch,
    isFeatureIdSearch,
    // 下面是方法
    clearState,
    handleLayerSelectChange,
    handleShowAttributeFilterBuilderChange,
    handleAttributeQueryClick,
    handleClickFieldTable,
    handleAddSqlStrClick,
    handleGetFieldValueClick,
    handleClickFieldValueTable,
    handleClearAttributeFilterClick,
    getAttributeTableMaxHeight,
    destroyAttributeTable
  }
}
