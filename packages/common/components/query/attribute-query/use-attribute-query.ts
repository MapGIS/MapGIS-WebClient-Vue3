import { computed, onMounted, reactive, toRefs, watch, watchEffect, onUnmounted, onDeactivated } from 'vue'
import type { SetupContext } from 'vue'
import type { AttributeQueryProps, AttributeQueryEmits } from './types'
import { useView, useQueryResult } from '@mapgis/webclient-vue3-common-hooks'
import { findLayerByIdAsync, isSublayer } from '@mapgis/webclient-vue3-common-utils'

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
    destoryAttributeTable
  } = useQueryResult(props)

  const { LayerType, SubLayerType } = zondy.enum
  const { MapServer, FeatureServer, ArcGISMapServer } = zondy.service

  const state = reactive({
    // 选择的图层ID
    selectedLayerId: '',
    // 图层ID
    layerId: props.layerId,
    // 子图层ID
    sublayerId: props.sublayerId,
    // 属性过滤条件
    attributeFilter: props.attributeFilter,
    // 返回的最大记录数
    maxRecordCount: props.maxRecordCount,
    // 返回的字段列表
    fieldList: props.fieldList,
    // 是否显示属性过滤条件构造器
    showAttributeFilterBuilder: false,
    // 属性值查询数量
    fieldValueCount: 300,
    // 字段信息表格数据
    fieldTableData: [],
    // 属性值表格数据
    fieldValueTableData: [],
    // 当前进行属性查询的图层
    attributeQueryLayer: null,
    // 图层类型列表
    layerTypes: [LayerType.ArcGISMapImage, LayerType.IGSMapImage, LayerType.IGSFeature],
    // 子图层类型列表
    sublayerTypes: [SubLayerType.ArcGISMapImageSub, SubLayerType.IGSMapImageSub],
    // 构建查询参数
    layerParams: null,
    // 构建的其他查询选项
    queryOtherOptions: null
  })
  // 当前选中的字段信息表格中的行
  let fieldCurrentRow
  // 查询服务对象
  let queryServer
  // 查询参数
  let queryOptions

  // 字段信息表头
  const feildTableColumn = [
    {
      title: '字段名',
      dataIndex: 'name',
      ellipsis: true,
      key: 'name'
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
    const { attributeQueryLayer } = state

    if (attributeQueryLayer) {
      if (isSublayer(attributeQueryLayer, zondy)) {
        return {
          title: attributeQueryLayer.title,
          tip: `${attributeQueryLayer.layer.title}/${attributeQueryLayer.title}`
        }
      } else {
        return {
          title: attributeQueryLayer.title,
          tip: attributeQueryLayer.title
        }
      }
    }

    return null
  })

  // 当前是否能够进行属性查询
  const attributeQueryEnabled = computed(() => {
    return !!state.attributeQueryLayer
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
      state.attributeQueryLayer = props.layer
      _init()
    }
  )

  watchEffect(async () => {
    const { attributeQueryLayer } = state

    if (!attributeQueryLayer) {
      // 清除上一次的记录
      _clearLastRecord()
      return
    }

    const serviceType = attributeQueryLayer.type

    // 清除上一次的记录
    _clearLastRecord()

    let result

    // SubLayerType.IGSMapImageSub 地图服务子图层
    // SubLayerType.ArcGISMapImageSub ArcGIS地图服务子图层
    // LayerType.IGSFeature 要素服务图层
    switch (serviceType) {
      case SubLayerType.IGSMapImageSub:
      case SubLayerType.ArcGISMapImageSub:
        // 子图层中已有字段信息，此处只构造queryServer和options对象
        _getQuerySeverAndOptions(attributeQueryLayer.layer, attributeQueryLayer.id)
        // 获取图层展示的属性字段
        _getMapImageLayerFields(attributeQueryLayer.fields)
        break
      case LayerType.IGSFeature:
        // IGSFeatureLayer自带queryFeatures方法，查询gdbp需要使用queryFeaturesInLayers方法
        _getQuerySeverAndOptions(attributeQueryLayer)
        // attributeQueryLayer中无属性字段，调用接口获取图层展示的属性字段
        result = await queryServer.queryFeaturesInLayers({ ...queryOptions, resultRecordCount: 1 })
        _getIGSFeatureLayerFields(result)
        break
      default:
        break
    }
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
   * 清除绘制
   */
  function clearState() {
    // 销毁属性表
    destoryAttributeTable()
  }

  function handleLayerSelectChange() {
    state.attributeQueryLayer = layerSelectRef.value.getSelectLayers()[0]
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
    const { attributeFilter, attributeQueryLayer } = state

    // 构建查询对象
    state.layerParams = {
      layer: attributeQueryLayer,
      attributeFilter,
      maxRecordCount: state.maxRecordCount,
      fieldList: state.fieldList
    }

    state.queryOtherOptions = {}

    emit('queryParamsChange', { queryLayer: state.layerParams, options: state.queryOtherOptions })

    tryOpenAttributeTable()
  }

  /**
   * 字段信息表格点击事件
   * @param row 当前点击的表格行
   */
  function handleClickFieldTabel(row) {
    fieldCurrentRow = row
    // 组装sql
    _addSqlStr(row.value)
    // 获取属性值信息
    _getFieldValue()
  }

  /**
   * 运算符号点击事件
   * @param symbol 运算符号
   */
  function handleaddSqlStrClick(symbol) {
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
    if (!state.attributeQueryLayer) {
      findLayerByIdAsync({
        layerId: props.layerId,
        sublayerId: props.sublayerId,
        map,
        callback: layer => {
          state.attributeQueryLayer = layer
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
    queryServer = null
    queryOptions = null
  }

  /**
   * 通过layer对象构造查询服务和参数
   * @param layer layer对象
   * @param layer 子图层id
   */
  function _getQuerySeverAndOptions(layer, sublayerId?: string) {
    const { type, url, headers, gdbp, tokenKey, tokenValue } = layer

    // LayerType.IGSMapImage 地图服务图层
    // LayerType.ArcGISMapImage ArcGIS地图服务图层
    // LayerType.IGSFeature 要素服务图层
    switch (type) {
      case LayerType.IGSMapImage:
        queryServer = new MapServer({
          url,
          tokenKey,
          tokenValue,
          headers
        })
        queryOptions = { layerId: sublayerId }
        break
      case LayerType.IGSFeature:
        queryServer = new FeatureServer({
          url,
          tokenKey,
          tokenValue,
          headers
        })
        queryOptions = { gdbp }
        break
      case LayerType.ArcGISMapImage:
        queryServer = new ArcGISMapServer({
          url,
          tokenKey,
          tokenValue,
          headers
        })
        queryOptions = { layerId: sublayerId }
        break
      default:
        break
    }
  }

  /**
   * 获取IGSMapImageLayer和ArcGISMapImageLayer图层中的展示字段
   * @param fields 地图服务要素属性字段
   */
  function _getMapImageLayerFields(fields) {
    if (fields) {
      state.fieldTableData = fields.map((field, index) => {
        return {
          index,
          name: field.alias || field.name,
          value: field.name,
          type: fieldTypeCN[field.type.toUpperCase()] || field.type
        }
      })
    } else {
      state.fieldTableData = []
    }
  }

  /**
   * 获取IGSFeatureLayer图层中的展示字段
   * @param result 要素服务要素属性字段
   */
  function _getIGSFeatureLayerFields(result) {
    const featureInfos = result?.data?.featureInfos

    if (featureInfos && featureInfos[0]) {
      const { FldAlias, FldName, FldType } = featureInfos[0]
      const fields = []

      FldName.forEach((item, index) => {
        fields.push({
          index,
          name: FldAlias[index] || item,
          value: item,
          type: fieldTypeCN[FldType[index].toUpperCase()] || FldType[index]
        })
      })
      state.fieldTableData = fields
    } else {
      state.fieldTableData = []
    }
  }

  /**
   * 拼接查询条件中的SQL语句
   * @param str 当前选中的查询参数
   */
  function _addSqlStr(str) {
    let { attributeFilter } = state
    const { DOUBLE, INT, LONG } = fieldTypeCN
    const lastFieldType = fieldCurrentRow?.type

    // 是否按照符号处理, %比较特殊m, 是作为值跟在like后面的
    const isSymbol = symbols.includes(str) && str !== '%'
    const connectSymbol = ['>=', '<=', '>', '<', '=', '!=', 'like']
    const numberType = [DOUBLE, INT, LONG]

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
    const { fieldValueCount, attributeQueryLayer } = state
    const { type } = attributeQueryLayer
    let result

    // SubLayerType.IGSMapImageSub 地图服务子图层
    // SubLayerType.ArcGISMapImageSub ArcGIS地图服务子图层
    // LayerType.IGSFeature 要素服务图层
    switch (type) {
      case SubLayerType.IGSMapImageSub:
        result = await queryServer.queryFeatures({ ...queryOptions, resultRecordCount: fieldValueCount })
        _getFieldValueByQueryFeatures(result)
        break
      case LayerType.IGSFeature:
      case SubLayerType.ArcGISMapImageSub:
        result = await queryServer.queryFeaturesInLayers({ ...queryOptions, resultRecordCount: fieldValueCount })
        _getFieldValueByQueryFeatures(result)
        break
      default:
        break
    }
  }

  /**
   * 获取当前展示的属性值数据
   * @param result 查询返回结果
   */
  function _getFieldValueByQueryFeatures(result) {
    const features = result?.data?.featureSet?.features
    const { value } = fieldCurrentRow

    if (features) {
      // 过滤掉空属性值的项
      state.fieldValueTableData = features
        .map((feature, index) => {
          return feature.attributes[value] ? { value: feature.attributes[value], index } : null
        })
        .filter(feature => feature)
    } else {
      state.fieldValueTableData = []
    }
  }

  return {
    ...toRefs(state),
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
    // 下面是方法
    clearState,
    handleLayerSelectChange,
    handleShowAttributeFilterBuilderChange,
    handleAttributeQueryClick,
    handleClickFieldTabel,
    handleaddSqlStrClick,
    handleGetFieldValueClick,
    handleClickFieldValueTable,
    handleClearAttributeFilterClick,
    getAttributeTableMaxHeight,
    destoryAttributeTable
  }
}
