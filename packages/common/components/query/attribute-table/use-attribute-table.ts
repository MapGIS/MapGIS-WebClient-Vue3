import { reactive, toRefs, onMounted, onUnmounted, watch, computed } from 'vue'
import type { SetupContext } from 'vue'
import type { AttributeTableProps, AttributeTableEmits } from './types'
import { useView } from '@mapgis/webclient-vue3-common-hooks'
import { deepClone } from '@mapgis/webclient-vue3-common-utils'
import dayjs from 'dayjs'
import { useFullscreen } from '@vueuse/core'
import { getAttributeTableQueryRequest } from './attribute-table-tool'

export const useAttributeTable = (
  props: AttributeTableProps,
  emit: SetupContext<AttributeTableEmits>['emit'],
  attributeTableContainerRef,
  attributeTableRef
) => {
  // Here void operator is used to avoid TypeScript's used variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { zondy } = useView()
  const { toggle, isFullscreen } = useFullscreen(attributeTableContainerRef)

  const { LayerType } = zondy.enum

  const state = reactive({
    // 属性表加载状态
    loading: false,
    // 属性表展示的列
    tableColumns: [],
    // 属性表初始展示的列
    tableColumnsCache: [],
    // 属性表数据（要素列表，包含属性、几何等信息）
    attributeTableData: [],
    // 属性表分页器参数
    pagination: {
      current: 1,
      pageSize: 10,
      total: 0,
      pageSizeOptions: ['5', '10', '20', '30', '50']
    },
    // 是否使用水平滚动条
    useScrollX: false,
    // 垂直滚动条的高度
    scrollY: 0,
    // 是否随地图范围过滤
    filterWithMap: false,
    // 高亮已选择
    hightlightSelection: false,
    // 选中的行
    selection: []
  })

  // 查询请求体
  let queryRequest
  // 查询几何
  let queryGeometry
  // 查询属性条件
  let queryFilter

  // 属性表的行key
  const rowKey = computed(() => {
    let layer = props.layerParams.layer

    // 如果当前图层是子图层，则采用子图层
    if ((layer as any).layer) {
      layer = (layer as any).layer
    }

    return _getRowKey(layer)
  })

  // 可显示的属性列
  const visibleColumns = computed(() => {
    const columns = state.tableColumns.filter(col => col.visible)
    if (!state.useScrollX) {
      columns.forEach(col => {
        col.width = `${100 / columns.length}%`
      })
    }

    return columns
  })

  // 勾选行数提示信息
  const selectedDescription = computed(() => {
    if (props.layerParams && props.layerParams.layer) {
      const length = selectedRowKeys.value.length

      const { title } = props.layerParams.layer as any

      return `${title}（${length} 已选择）`
    }

    return ''
  })

  // 属性表选中行的rowKey列表
  const selectedRowKeys = computed(() => {
    return state.selection.map(item => item.attributes[rowKey.value])
  })

  // 列展示是否半选
  const columnSelectIndeterminate = computed(() => {
    return !isColumnAllSelected.value && state.tableColumns.some(column => column.visible)
  })

  // 列展示是否全部选中
  const isColumnAllSelected = computed(() => {
    return state.tableColumns.every(column => column.visible)
  })

  watch(
    () => props.layerParams,
    () => {
      _queryBaseInfo()
      _query()
    }
  )

  watch(
    () => props.queryOtherOptions,
    () => {
      _queryBaseInfo()
      _query()
    }
  )

  watch(
    () => isFullscreen.value,
    () => {
      _calcTableScrollY()
    }
  )

  // 组件加载完毕事件
  onMounted(() => {
    _queryBaseInfo()
    _query()
  })

  // 组件销毁事件
  onUnmounted(() => {
    // 清除
    _clear()
  })

  /**
   * 分页信息
   */
  function showPaginationTotal(total, range) {
    return `显示${range[0]}-${range[1]}条，共有 ${total}条`
  }

  /**
   * pageSize变化事件
   * @param current 当前页
   * @param size 当前页pageSize数量
   */
  function handlePaginationShowSizeChange(current, size) {
    state.pagination.current = current
    state.pagination.pageSize = size

    _query()
  }

  /**
   * 分页数变化事件
   * @param page 变化后的页数
   */
  function handlePaginationChange(page) {
    state.pagination.current = page

    _query()
  }

  /**
   * 勾选/取消勾线某一行或多行事件
   * @param selectedRowKeys 选中的rowKeys数组
   * @param selectedRows  选中的行
   */
  function handleSelectChange(_selectedRowKeys, selectedRows) {
    state.selection = selectedRows
  }

  /**
   * 表格行单击事件
   * @param row 当前单击的行信息
   */
  function handleRowClick(row) {
    console.log(row)
  }

  /**
   * 表格行双击事件
   * @param row 当前双击的行信息
   */
  function handleRowDbClick(row) {
    console.log(row)
  }

  /**
   * 刷新
   */
  function handleRefreshClick() {
    _query()
  }

  /**
   * 列展示全选/取消全选事件
   */
  function handleColumnAllSelectChange() {
    // 全部选中则取消选中
    if (isColumnAllSelected.value) {
      state.tableColumns.forEach(column => (column.visible = false))
    } else if (columnSelectIndeterminate.value) {
      // 半选状态则全部选中
      state.tableColumns.forEach(column => (column.visible = true))
    } else {
      state.tableColumns.forEach(column => (column.visible = true))
    }
  }

  function handleResetColumns() {
    state.tableColumns = Object.assign(state.tableColumns, deepClone(state.tableColumnsCache))
  }

  /**
   * 缩放至已选择按钮
   */
  function handleZoomTo() {
    console.log('handleZoomTo')

    if (state.selection.length == 0) return
  }

  /**
   * 清除已选择按钮
   */
  function handleClearSelection() {
    console.log('handleClearSelection')

    _clearSelection()
  }

  /**
   * 全屏切换
   */
  function handleToggleScreen() {
    toggle()
  }

  /**
   * 点击关闭按钮时响应
   */
  function handleClose() {
    console.log('handleClose')

    // 清除内容
    _clear()

    // 发送关闭事件
    emit('close')
  }

  /**
   * 属性表查询基本信息
   */
  function _queryBaseInfo() {
    const { layerParams, queryOtherOptions } = props

    if (!layerParams) return

    // 重新设置为第一页，因为这里表示图层可能发生了变化
    state.pagination.current = 1
    // 查询请求体
    queryRequest = getAttributeTableQueryRequest(layerParams, queryOtherOptions)
    // 查询几何
    queryGeometry = layerParams.geometry
    // 查询属性条件
    queryFilter = layerParams.attributeFilter

    switch (queryRequest.queryLayerType) {
      case LayerType.IGSFeature:
        _queryBaseInfoByIGSFeature(layerParams)
        break
      case LayerType.IGSMapImage:
      case LayerType.ArcGISMapImage:
        _queryBaseInfoByMapImage(layerParams)
        break
        break
      default:
        break
    }
  }

  /**
   * 属性表查询事件
   */
  async function _query() {
    if (!queryRequest) return

    // 开始加载状态
    state.loading = true

    const { queryServer, queryMethodName, queryOptions } = queryRequest

    // 更新当前查询参数
    queryOptions.updateOptions(queryOptions.options, {
      geometry: queryGeometry,
      filter: queryFilter,
      pageNumber: state.pagination.current,
      pageSize: state.pagination.pageSize
    })

    // 执行查询
    const queryData = await queryServer[queryMethodName]({ ...queryOptions.options })

    // 获取查询结果
    state.attributeTableData = queryData?.data?.featureSet?.features

    // 重新计算table表格的高度
    _calcTableScrollY()

    // 加载结束
    state.loading = false
  }

  /**
   * 通过要素服务类型图层查询属性表信息
   */
  async function _queryBaseInfoByIGSFeature(layerParams) {
    const { queryServer, queryMethodName, queryOptions } = queryRequest
    const queryCountOptions = { ...queryOptions.options, returnCountOnly: true }
    const queryData = await queryServer[queryMethodName](queryCountOptions)
    const { FldAlias, FldName, FldType, TotalCount } = queryData?.data?.featureInfos[0]
    const fields = FldName.map((name, index) => {
      return {
        name,
        value: FldAlias[index],
        type: FldType[index]
      }
    })

    // 构建表格信息
    _buildTableInfo(layerParams.fieldList, fields, TotalCount ?? 0)
  }

  /**
   * 通过要素服务类型图层查询属性表信息
   */
  async function _queryBaseInfoByMapImage(layerParams) {
    const { queryServer, queryMethodName, queryOptions } = queryRequest
    const queryCountOptions = { ...queryOptions.options, returnCountOnly: true }
    const queryData = await queryServer[queryMethodName](queryCountOptions)
    const fields = layerParams.layer.fields

    // 构建表格信息
    _buildTableInfo(layerParams.fieldList, fields, queryData?.data?.count ?? 0)
  }

  /**
   * 构建表格信息
   *
   * @param fields 字段列表
   * @param total 结果总数
   */
  function _buildTableInfo(outFields, fields, total) {
    // 设置表格记录总数
    state.pagination.total = total

    // 设置表格列结构
    // 如果外部指定了需要的字段列表，则在构造表格的列时，需要进行过滤
    if (outFields && outFields.length > 0) {
      fields = fields.filter(field => outFields.includes(field.name))
    }

    // 是否使用水平滚动条
    state.useScrollX = fields.length > 10

    // 设置表头信息
    state.tableColumns = fields.map(field => {
      const column: any = {
        title: field.alias || field.name,
        key: field.name,
        dataIndex: `attributes.${field.name}`,
        align: 'left',
        ellipsis: true,
        visible: true,
        customRender: ({ record }) => record.attributes[field.name]
      }

      // 如果数量超过10设置固端宽度，否则设置百分比
      if (state.useScrollX) {
        column.width = 180
      } else {
        column.width = `${100 / fields.length}%`
      }

      const sortable = !['GEOMETRY', 'STRING'].includes(field.type.toUpperCase())

      if (sortable) {
        column.sorter = (a, b) => _sorterFunciton(a.attributes[column.key], b.attributes[column.key], field.type)
      }

      return column
    })

    // 克隆初始列数据
    state.tableColumnsCache = deepClone(state.tableColumns)
  }

  /**
   * 属性表排序方法
   */
  function _sorterFunciton(a: any, b: any, type: string) {
    const numberArr: Array<string> = ['BYTE', 'SHORT', 'INT', 'LONG', 'FLOAT', 'DOUBLE', 'BINARY']
    const timeArr: Array<string> = ['TIME', 'DATE', 'TIMESTAMP']

    // 数字类型的排序
    if (numberArr.includes(type.toUpperCase())) {
      return a - b
    }

    // 时间类型的排序
    if (timeArr.includes(type.toUpperCase())) {
      return dayjs(a).isAfter(dayjs(b))
    }

    return false
  }

  /**
   * 清除选择项
   */
  function _clearSelection() {
    state.selection = []
  }

  /**
   * 清除所有内容，包括添加到地图上的标绘
   */
  function _clear() {
    console.log('attribute table _clear')
  }

  /**
   *  根据layer对象类型获取表格的rowKey
   * @param layer layer对象
   */
  function _getRowKey(layer) {
    const { type } = layer

    switch (type) {
      case LayerType.IGSFeature:
        return 'ID'
      case LayerType.IGSMapImage:
      case LayerType.ArcGISMapImage:
        return 'FID'
      default:
        return 'fid'
    }
  }

  /**
   * 计算表格内容高度
   */
  function _calcTableScrollY() {
    // 30 is table header height,31 is bleow pagination height
    if (isFullscreen.value) {
      state.scrollY = window.innerHeight - attributeTableRef.value?.$el.getBoundingClientRect().top - 30 - 31
    } else {
      state.scrollY = props.customMaxHeight(attributeTableRef.value?.$el) - 30 - 31
    }
  }

  return {
    ...toRefs(state),
    isFullscreen,
    // 下面是计算属性
    rowKey,
    visibleColumns,
    selectedRowKeys,
    columnSelectIndeterminate,
    isColumnAllSelected,
    selectedDescription,
    // 下面是方法
    showPaginationTotal,
    handlePaginationShowSizeChange,
    handlePaginationChange,
    handleSelectChange,
    handleRowClick,
    handleRowDbClick,
    handleRefreshClick,
    handleColumnAllSelectChange,
    handleResetColumns,
    handleZoomTo,
    handleClearSelection,
    handleToggleScreen,
    handleClose
  }
}
