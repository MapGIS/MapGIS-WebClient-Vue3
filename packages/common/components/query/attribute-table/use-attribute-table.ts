import { reactive, toRefs, onMounted, onUnmounted, watch, computed, getCurrentInstance } from 'vue'
import type { SetupContext } from 'vue'
import type { AttributeTableProps, AttributeTableEmits } from './types'
import { defaultQueryShowStyle } from '../feature-query/types'
import { useView } from '@mapgis/webclient-vue3-common-hooks'
import type { LayerService, MapPopup } from '@mapgis/webclient-vue3-common-utils'
import { createLayerService, createMapPopup } from '@mapgis/webclient-vue3-common-utils'
import { uuid, getImageDimensions } from '@mapgis/webclient-vue3-ui-utils'
import {
  ViewEventType,
  Geometry,
  Feature,
  GeometryEngine,
  ElevationInfo,
  ElevationMode
} from '@mapgis/webclient-common'
import { cloneDeep, throttle, debounce } from 'lodash-es'
import dayjs from 'dayjs'
import { useFullscreen } from '@vueuse/core'
import defaultMarkerImage from './images/marker.png'
import highlightMarkerImage from './images/marker-highlight.png'
import AttributeTablePopup from './attribute-table-popup.vue'

export const useAttributeTable = (
  props: AttributeTableProps,
  emit: SetupContext<AttributeTableEmits>['emit'],
  attributeTableContainerRef,
  attributeTableRef
) => {
  // Here void operator is used to avoid TypeScript's used variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const componentInstance = getCurrentInstance()!
  const { zondy, viewState, map } = useView()
  const { toggle, isFullscreen } = useFullscreen(attributeTableContainerRef)

  const { GeometryType, LayerType, SubLayerType } = zondy.enum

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
    selection: [],
    // 查询结果显示样式
    queryShowStyle: undefined,
    // 显示模式
    selectedShowMode: [],
    // 内置的属性过滤相关参数
    // 属性过滤是否显示
    filterVisible: false,
    // 属性过滤表达式
    filterExpression: '',
    // 查询参数featureIds
    featureIds: [],
    // 属性表要素查询参数
    layerQueryOptions: null,
    // 内置的属性统计相关参数
    statisticsVisible: false
  })

  // 图层服务
  let layerService: LayerService
  // 查询几何
  let queryGeometry
  // 查询属性条件
  let queryFilter
  // 查询要素id条件
  let queryFeatureIds
  // 范围过滤的查询几何
  let filterWithMapQueryGeometry
  // 属性表勾选项的范围
  let selectionExtent
  // 图形图层，用于展示查询后的图形
  let graphicsLayer
  // 弹窗，用于展示查询结果属性
  let popup: MapPopup
  // 要素的id列表
  let featureIds = []
  // marker的id列表
  let markerIds = []
  // 鼠标移动或点击拾取到的前一个要素
  let preFeature
  // 鼠标移动的节流函数
  let throttlePointerMove
  // 视图变化的防抖函数
  let debounceViewChange
  // 视图变化是否由选择行缩放操作触发标识
  let isViewChangeBySelectionZoom = false

  // 排序字段类型
  const numberArr: Array<string> = ['BYTE', 'SHORT', 'INT', 'LONG', 'FLOAT', 'DOUBLE', 'BINARY']
  const timeArr: Array<string> = ['TIME', 'DATE', 'TIMESTAMP']

  // 初始化默认的绘查询结果显示样式
  if (!props.queryShowStyle || !Object.keys(props.queryShowStyle).length) {
    state.queryShowStyle = { ...defaultQueryShowStyle }
  } else {
    // 合并默认的样式
    state.queryShowStyle = { ...defaultQueryShowStyle, ...props.queryShowStyle }
  }
  if (state.queryShowStyle.markerStyle.defaultImage === '') {
    state.queryShowStyle.markerStyle.defaultImage = defaultMarkerImage
  }
  if (state.queryShowStyle.markerStyle.highlightImage === '') {
    state.queryShowStyle.markerStyle.highlightImage = highlightMarkerImage
  }
  // 初始化选中的显示模式
  state.selectedShowMode = [state.queryShowStyle.showMode]

  // 可自动高亮已选择的
  const hightlightable = computed(() => {
    return props.queryShowStyle.showMode === 'markerHighlight'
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
    return state.selection.map(item => item.id)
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

  // 监听 isActive 变化，可以更细粒度控制逻辑
  watch(
    () => props.isActive,
    newVal => {
      if (newVal) {
        _activated()
      } else {
        _deactivated()
      }
    }
  )

  // 组件加载完毕事件
  onMounted(() => {
    _queryBaseInfo()
    _query()

    // 添加鼠标事件监听
    _addMouseEventListener()
  })

  // 组件销毁事件
  onUnmounted(() => {
    // 清除
    _clear()
  })

  /**
   * 过滤属性
   * @param filterExpression 过滤条件
   */
  function filterAttributes(filterExpression) {
    state.filterExpression = filterExpression

    // 重置分页page
    state.pagination.current = 1
    // 重新查询
    _query()
  }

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

    // 更新选择项样式
    _updateSelectionStyle()

    // 勾选变化标识，开启范围过滤时，通过勾选触发的缩放至操作导致的视图范围变化时不触发范围过滤逻辑
    isViewChangeBySelectionZoom = true

    // 每次选择变化后自动缩放至所选行
    handleZoomTo()
  }

  /**
   * 表格行单击事件，单击平移
   * @param row 当前单击的行信息
   */
  function handleRowClick(row) {
    const payload = {
      layer: props.layerParams.layer,
      feature: row,
      prevent: false
    }

    // 发送单击事件
    emit('attributeTableRowClick', payload)

    // 如果事件响应者没有组织默认行为，则进行平移
    if (!payload.prevent) {
      const { extent } = _formatGeometry(row.geometry)
      if (extent) {
        const { xmax, xmin, ymax, ymin } = extent
        const center = [(xmin + xmax) / 2, (ymin + ymax) / 2]

        // 防止缩放 三维下设置高度 二维下设置当前地图级别
        if (viewState.viewMode === '3D') {
          // 获取相机高度
          const viewer = viewState.view.getInnerView()
          const height = viewer.camera.positionCartographic.height
          center.push(height)
          viewState.view.flyTo({ center })
        } else {
          viewState.view.flyTo({ center, zoom: viewState.view.zoom })
        }
      }
    }
  }

  /**
   * 表格行双击事件，双击缩放
   * @param row 当前双击的行信息
   */
  function handleRowDbClick(row) {
    const extent = Geometry.fromJSON(row.geometry).extent

    const payload = {
      layer: props.layerParams.layer,
      feature: row,
      prevent: false
    }

    // 发送单击事件
    emit('attributeTableRowDoubleClick', payload)

    // 如果事件响应者没有组织默认行为，则进行缩放
    if (!payload.prevent) {
      if (extent) {
        viewState.view.flyTo({ extent })
      }
    }
  }

  async function handleShowModeClick({ key }) {
    state.queryShowStyle.showMode = key
    state.selectedShowMode = [key]

    // 移除地图上的图形和弹窗
    _clearQueryGraphics()

    // 添加地图上的图形
    await _addQueryGraphics()

    // 更新选择项样式
    _updateSelectionStyle()
  }

  /**
   * 导出
   */
  function handleExportMenuClick({ key }) {
    if (layerService) {
      const queryOptions = {
        ..._buildQueryOptions(),
        pageNumber: 1,
        pageSize: state.pagination.total
      }

      layerService.exportAttributes(queryOptions, {
        f: key
      })
    }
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
    state.tableColumns = Object.assign(state.tableColumns, cloneDeep(state.tableColumnsCache))
  }

  /**
   * 开启/关闭范围过滤事件
   */
  function handleFilterWithMapChange(checked) {
    if (checked) {
      filterWithMapQueryGeometry = viewState.view.getExtent()
      _addViewChangeEventListener()
    } else {
      _removeViewChangeEventListener()
    }
    // 重置'视图变化是否由选择行缩放操作触发'标识
    isViewChangeBySelectionZoom = false
    // 重置分页page
    state.pagination.current = 1
    _query()
  }

  /**
   * 开启/关闭高亮选择事件
   */
  function handleHightlightSelectionChange(checked) {
    if (graphicsLayer) {
      // 高亮已选择只适用于标注高亮模式
      if (state.queryShowStyle.showMode === 'markerHighlight') {
        // 将已勾选的项进行高亮
        if (checked) {
          // 获取已勾选的
          const selectedFeatureIds = state.selection.map(feature => feature.id)
          // 将勾选的要素高亮
          graphicsLayer.graphics.items.forEach(feature => {
            if (selectedFeatureIds.includes(feature.id)) {
              feature.visible = true
            } else if (featureIds.includes(feature.id)) {
              feature.visible = false
            }
          })
        } else {
          // 取消已高亮的项
          graphicsLayer.graphics.items.forEach(feature => {
            if (featureIds.includes(feature.id)) {
              feature.visible = false
            }
          })
        }
      }
    }
  }

  /**
   * 缩放至已选择按钮
   */
  function handleZoomTo() {
    if (state.selection.length == 0) return

    selectionExtent = _getSelectionExtent()
    const viewExtent = viewState.view.getExtent()
    if (
      viewExtent.ymin !== selectionExtent.ymin ||
      viewExtent.xmin !== selectionExtent.xmin ||
      viewExtent.ymax !== selectionExtent.ymax ||
      viewExtent.xmax !== selectionExtent.xmax
    ) {
      viewState.view.flyTo({ extent: selectionExtent })
    }
  }

  /**
   * 清除已选择按钮
   */
  function handleClearSelection() {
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
    // 清除内容
    _clear()

    // 发送关闭事件
    emit('close')
  }

  /**
   * 属性过滤提交
   * @param filterExpression 属性过滤条件
   * @param featureIds featureIds
   */
  function handleFilterSubmit(filterExpression, featureIds) {
    // 处理filterExpression和featureIds
    state.filterExpression = filterExpression
    state.featureIds = featureIds

    _attributeFilterExecuteQuery()
  }

  /**
   * 属性过滤重置
   */
  function handleFilterReset() {
    // 重置filterExpression和featureIds
    state.filterExpression = ''
    state.featureIds = props.layerParams.featureIds || []

    _attributeFilterExecuteQuery()
  }

  /**
   * 属性过滤查询
   */
  function _attributeFilterExecuteQuery() {
    state.filterVisible = false
    // 重置分页page
    state.pagination.current = 1
    // 重新查询
    _query()
  }

  /**
   * 属性表查询基本信息
   */
  async function _queryBaseInfo() {
    const { layerParams } = props

    if (!layerParams) return

    // 重新设置为第一页，因为这里表示图层可能发生了变化
    state.pagination.current = 1
    // 图层服务创建
    layerService = createLayerService(layerParams.layer)
    // 查询几何
    queryGeometry = layerParams.geometry
    // 查询属性条件
    queryFilter = layerParams.attributeFilter
    // 查询要素id
    queryFeatureIds = layerParams.featureIds || []

    // featureIds
    if (layerParams.featureIds) {
      state.featureIds = layerParams.featureIds
    }

    if (layerService) {
      const fields = await layerService.getFields()

      // 构建表格信息
      _buildTableInfo(layerParams.fieldList, fields)
    }
  }

  /**
   * 属性表查询事件
   */
  async function _query() {
    if (!layerService) return

    // 开始加载状态
    state.loading = true

    // 清除选择项
    _clearSelection()

    // 清除查询后生成的的图形
    _clearQueryGraphics()

    // 构造查询选项
    const queryOptions = _buildQueryOptions()

    // 记录查询参数
    state.layerQueryOptions = queryOptions

    // 查询总数
    state.pagination.total = await layerService.queryFeaturesCount(queryOptions)

    // 查询要素
    const features = await layerService.queryFeatures(queryOptions)
    // 添加id属性，作为属性表的key
    state.attributeTableData = features.map(feature => {
      return {
        id: uuid(),
        ...feature
      }
    })

    // 重新计算table表格的高度
    _calcTableScrollY()

    // 添加查询后生成的图形
    _addQueryGraphics()

    // 加载结束
    state.loading = false
  }

  /**
   * 构建表格信息
   *
   * @param fields 字段列表
   */
  function _buildTableInfo(outFields, fields) {
    // 设置表格列结构
    // 如果外部指定了需要的字段列表，则在构造表格的列时，需要进行过滤
    if (outFields && outFields.length > 0) {
      fields = fields.filter(field => outFields.includes(field.name))
    }

    // 从layerService上获取layer对象
    if (layerService.layer) {
      const { type } = layerService.layer
      // IGS的要素服务和地图服务进行展示时,添加FID字段
      if ([LayerType.IGSFeature, SubLayerType.IGSMapImageSub].includes(type)) {
        fields.unshift({
          name: 'FID',
          type: 'long'
        })
      }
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

      // 确保排序可用，不可用的字段不显示排序
      const sortable = [...numberArr, ...timeArr].includes(field.type.toUpperCase())

      if (sortable) {
        column.sorter = (a, b) => _sorterFunciton(a.attributes[column.key], b.attributes[column.key], field.type)
      }

      return column
    })

    // 克隆初始列数据
    state.tableColumnsCache = cloneDeep(state.tableColumns)
  }

  /**
   * 属性表排序方法
   */
  function _sorterFunciton(a: any, b: any, type: string) {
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

    // 更新选择项样式
    _updateSelectionStyle()
  }

  /**
   * 清除所有内容，包括添加到地图上的标绘
   */
  function _clear() {
    // 清除所有的图形
    _clearQueryGraphics()

    // 删除图层
    if (graphicsLayer) {
      viewState.view.graphicsLayers.remove(graphicsLayer)
      graphicsLayer = null
    }

    // 删除视图事件监听
    _removeMouseEventListener()
    _removeViewChangeEventListener()
  }

  /**
   * 计算表格内容高度
   */
  function _calcTableScrollY() {
    if (!attributeTableRef.value || !attributeTableRef.value?.$el) {
      return
    }

    // 30 is table header height,31 is bleow pagination height
    if (isFullscreen.value) {
      state.scrollY = window.innerHeight - attributeTableRef.value?.$el.getBoundingClientRect().top - 30 - 31
    } else {
      state.scrollY = props.customMaxHeight(attributeTableRef.value?.$el) - 30 - 31
    }
  }

  /**
   * 添加地图视图变化事件
   */
  function _addViewChangeEventListener() {
    // 二维视图上监听视图变化事件会触发moveend和zommend两次回调，使用防抖函数处理使属性表查询只生效一次
    debounceViewChange = debounce(_handleViewChangeEvent, 500)
    viewState.view.on(ViewEventType.viewChange, debounceViewChange)
  }

  /**
   * 处理地图视图变化事件
   */
  function _handleViewChangeEvent(_e) {
    // 勾选属性表的行视图变化不进行查询
    if (!isViewChangeBySelectionZoom) {
      // 特定场景下不进行查询，如单\双击属性表视图变化、勾选属性表的行视图变化
      filterWithMapQueryGeometry = viewState.view.getExtent()
      // 重置分页page
      state.pagination.current = 1
      // 查询
      _query()
    } else {
      isViewChangeBySelectionZoom = false
    }
  }

  /**
   * 移除地图视图变化事件
   */
  function _removeViewChangeEventListener() {
    // 重置范围过滤的geometry
    filterWithMapQueryGeometry = undefined
    if (debounceViewChange) {
      viewState.view.off(ViewEventType.viewChange, debounceViewChange)
      // 清除节流函数
      debounceViewChange.cancel()
    }
  }

  /**
   * 添加鼠标事件
   */
  function _addMouseEventListener() {
    viewState.view.on(ViewEventType.click, _handleMouseClickEvent)

    throttlePointerMove = throttle(_handleMouseMoveEvent, 100)
    viewState.view.on(ViewEventType.pointerMove, throttlePointerMove)
  }

  /**
   * 处理鼠标点击事件函数
   * @param event Event对象
   * @returns
   */
  function _handleMouseClickEvent(event) {
    if (!event) {
      return
    }

    const result = viewState.view.hitTest({
      x: event.x,
      y: event.y
    })

    if (!result) {
      return
    }

    if (state.queryShowStyle.showMode === 'markerHighlight') {
      // 如果是《标注高亮》模式下，则直接将Popup弹到标注图片的指定位置上
      _popupWhenHitTestMarker(result)
    } else if (state.queryShowStyle.showMode === 'featureHighlight') {
      // 如果是《要素高亮》模式下，则直接将Popup弹到要素的中心点位置上
      _popupWhenHitTestFeature(result)
    }
  }

  /**
   * 处理鼠标移动事件函数
   * @param event Event对象
   * @returns
   */
  function _handleMouseMoveEvent(event) {
    if (!event) {
      return
    }

    const result = viewState.view.hitTest({
      x: event.x,
      y: event.y
    })

    if (!result) {
      return
    }

    // 如果当前是《标注高亮》模式下，移动时查看是否移动到了marker上，如果是，则显示，如果没有移动到marker上，则隐藏
    if (state.queryShowStyle.showMode === 'markerHighlight') {
      hightlightWhenHitTestMarker(result)
    }
  }

  /**
   * 移除鼠标事件
   */
  function _removeMouseEventListener() {
    // 关闭点击事件
    viewState.view.off(ViewEventType.click, _handleMouseClickEvent)
    if (throttlePointerMove) {
      // 关闭鼠标移动事件
      viewState.view.off(ViewEventType.pointerMove, throttlePointerMove)
      // 清除节流函数
      throttlePointerMove.cancel()
    }
  }

  /**
   * 获取属性表选中的行的最大视图范围
   * @returns 属性表选中的行的最大视图范围
   */
  function _getSelectionExtent() {
    let spatialReference
    const selectionExtent = state.selection.reduce(
      (prev, cur) => {
        const { extent } = cur.geometry

        // 获取geometry对象的空间坐标参考系
        if (!spatialReference) {
          spatialReference = cur.geometry.spatialReference
        }
        // 返回最大的边界范围
        return {
          xmin: extent.xmin < prev.xmin ? extent.xmin : prev.xmin,
          ymin: extent.ymin < prev.ymin ? extent.ymin : prev.ymin,
          xmax: extent.xmax > prev.xmax ? extent.xmax : prev.xmax,
          ymax: extent.ymax > prev.ymax ? extent.ymax : prev.ymax
        }
      },
      {
        xmin: Number.MAX_VALUE,
        ymin: Number.MAX_VALUE,
        xmax: Number.MIN_VALUE,
        ymax: Number.MIN_VALUE
      }
    )

    // 将selectionExtent转为Geometry对象
    const selectionViewExtent = new zondy.geometry.Extent({ ...selectionExtent, spatialReference })

    return selectionViewExtent
  }

  /**
   * 格式化为与map对象坐标系一致的几何对象
   * @param geometry 几何对象
   * @returns map对象坐标系一致的几何对象
   */
  function _formatGeometry(geometry) {
    let formatGeometry = Geometry.fromJSON(geometry)
    // 坐标系不一致时进行转换
    if (formatGeometry.spatialReference.wkid !== map.spatialReference.wkid) {
      formatGeometry = zondy.geometry.Projection.project(formatGeometry, map.spatialReference)
    }
    return formatGeometry
  }

  /**
   * 格式化为经纬度坐标系的几何对象
   * @param geometry 几何对象
   * @returns 经纬度坐标系的几何对象
   */
  function _getLatLngGeometry(geometry) {
    let formatGeometry = Geometry.fromJSON(geometry)
    if (formatGeometry.spatialReference.wkid !== 4326) {
      formatGeometry = zondy.geometry.Projection.project(
        formatGeometry,
        new zondy.SpatialReference({
          wkid: 4326
        })
      )
    }
    return formatGeometry
  }

  /**
   * 构造查询选项
   */
  function _buildQueryOptions() {
    // 属性条件需要考虑传入的条件和过滤条件
    let attributeFilter = queryFilter
    let attributeFeatureIds = [...queryFeatureIds]

    if (state.filterExpression && state.filterExpression.trim().length > 0) {
      if (queryFilter && queryFilter.trim().length > 0) {
        // AND前后通过括号括起来
        attributeFilter = `(${queryFilter}) AND (${state.filterExpression})`
      } else {
        attributeFilter = state.filterExpression
      }
    }

    if (state.featureIds && state.featureIds.length) {
      attributeFeatureIds = state.featureIds
    }

    // 注意:IGS中where条件和objectIds条件同时存在时objectIds的优先级较高会导致where条件失效
    const queryOptions = {
      geometry: state.filterWithMap ? filterWithMapQueryGeometry : queryGeometry,
      distance: props.layerParams.distance,
      attributeFilter,
      featureIds: attributeFeatureIds,
      fieldList: props.layerParams.fieldList,
      pageNumber: state.pagination.current,
      pageSize: state.pagination.pageSize
    }

    return queryOptions
  }

  /**
   * 添加查询后生成的图形
   */
  async function _addQueryGraphics() {
    // 如果图形图层不存在，则添加
    if (!graphicsLayer) {
      graphicsLayer = new zondy.layer.GraphicsLayer()
      viewState.view.graphicsLayers.add(graphicsLayer)
    } else {
      // 清除查询后生成的的图形（这里再调用一次，放置_query异步方法中多次添加图形）
      graphicsLayer.removeAll()
    }

    // 添加要素
    const features = state.attributeTableData
      .map(feature => {
        const newFeature = new Feature(feature)
        newFeature.visible = false
        return newFeature
      })
      .filter(feature => feature.geometry)

    // 记录要素的id
    featureIds = features.map(feature => feature.id)

    if (state.queryShowStyle.showMode === 'markerHighlight') {
      // 标注高亮模式
      // 设置要素的要素为高亮样式
      features.forEach(feature => {
        _setFeatureHighlightStyle(feature)
      })

      // 添加要素
      graphicsLayer.addMany(features)

      // 自动计算标注大小
      await _calcMarkerImageSize()

      // 添加标注
      const markers = features.map(feature => {
        // 计算几何中心
        const center = _calcGeometryLabelPoint(feature.geometry)

        // 构造标注
        const marker = new Feature({
          id: `${feature.id}_marker`,
          // 考虑到geometry坐标系问题，直接克隆geometry
          geometry: center.clone(),
          // 将图片的底部中心点跟位置对齐
          symbol: new zondy.symbol.PictureMarkerSymbol({
            url: state.queryShowStyle.markerStyle.defaultImage,
            width: state.queryShowStyle.markerStyle.width,
            height: state.queryShowStyle.markerStyle.height,
            xoffset: 0,
            yoffset: state.queryShowStyle.markerStyle.height / 2
          }),
          elevationInfo: new ElevationInfo({
            mode: ElevationMode.OnTheScene
          }),
          attributes: feature.attributes,
          visible: true
        })
        return marker
      })
      // 添加marker
      graphicsLayer.addMany(markers)
      // 记录marker的id
      markerIds = markers.map(marker => marker.id)
    } else if (state.queryShowStyle.showMode === 'featureHighlight') {
      // 图层高亮模式
      // 设置要素的要素为默认样式并显示要素
      features.forEach(feature => {
        _setFeatureDefaultStyle(feature)
        feature.visible = true
      })

      // 添加要素
      graphicsLayer.addMany(features)
    }
  }

  /**
   * 清除查询后生成的图形
   */
  function _clearQueryGraphics() {
    // 移除全部内容
    if (graphicsLayer) {
      graphicsLayer.removeAll()
    }
    // 如果有弹窗，需要关闭弹窗
    _closePopup()

    // 重置前一个要素
    preFeature = null
  }

  /**
   * 设置要素为默认样式
   * @param feature 要素
   */
  function _setFeatureDefaultStyle(feature) {
    _updateFeatureStyle(feature, state.queryShowStyle.featureStyle)
  }

  /**
   * 设置要素为高亮样式
   * @param feature 要素
   */
  function _setFeatureHighlightStyle(feature) {
    _updateFeatureStyle(feature, state.queryShowStyle.highlightFeatureStyle)
  }

  /**
   * 更新要素样式
   * @param feature 要素
   * @param showStyle 显示样式
   */
  function _updateFeatureStyle(feature, showStyle) {
    const { geometry } = feature
    let symbol

    if (geometry === null) {
      return
    }

    switch (geometry.type) {
      case GeometryType.point:
      case GeometryType.multiPoint:
        symbol = zondy.symbol.Symbol.fromJSON(showStyle.marker)
        break
      case GeometryType.lineString:
      case GeometryType.multiLineString:
        symbol = zondy.symbol.Symbol.fromJSON(showStyle.line)
        break
      case GeometryType.polygon:
      case GeometryType.multiPolygon:
        symbol = zondy.symbol.Symbol.fromJSON(showStyle.fill)
        break
      default:
        break
    }

    feature.symbol = symbol
  }

  /**
   * 计算标注图片大小
   */
  async function _calcMarkerImageSize() {
    if (state.queryShowStyle.markerStyle.width === 0 || state.queryShowStyle.markerStyle.height === 0) {
      try {
        const imageSize: any = await getImageDimensions(state.queryShowStyle.markerStyle.defaultImage)

        state.queryShowStyle.markerStyle.width = imageSize.width
        state.queryShowStyle.markerStyle.height = imageSize.height
      } catch (error) {
        state.queryShowStyle.markerStyle.width = 20
        state.queryShowStyle.markerStyle.height = 27
      }
    }
  }

  /**
   * 计算几何对象的几何label点
   */
  function _calcGeometryLabelPoint(geometry) {
    let center = GeometryEngine.getLabelPoint(geometry)
    if (!center) {
      const { extent } = _formatGeometry(geometry)

      if (extent) {
        const { xmax, xmin, ymax, ymin } = extent
        center = Geometry.fromJSON({ type: GeometryType.point, coordinates: [(xmin + xmax) / 2, (ymin + ymax) / 2] })
      }
    }

    return center
  }

  /**
   * 更新选择项样式
   */
  function _updateSelectionStyle() {
    if (graphicsLayer) {
      const selectedFeatureIds = state.selection.map(feature => feature.id)
      const selectedMarkerIds = state.selection.map(feature => `${feature.id}_marker`)

      graphicsLayer.graphics.items.forEach(feature => {
        if (state.queryShowStyle.showMode === 'markerHighlight') {
          // 标注高亮模式下，如果开启了《高亮已选择》，那么对于选择的要素，需要显示，未选择的，需要隐藏
          if (state.hightlightSelection) {
            if (selectedFeatureIds.includes(feature.id)) {
              feature.visible = true
            } else if (featureIds.includes(feature.id)) {
              feature.visible = false
            }
          } else {
            if (featureIds.includes(feature.id)) {
              feature.visible = false
            }
          }

          // 标注高亮模式下，对于标注图标，那么对于选择的要素，要高亮图标，未选择的，采用普通图标
          // 更新marker图标
          if (selectedMarkerIds.includes(feature.id)) {
            feature.symbol.url = highlightMarkerImage
          } else if (markerIds.includes(feature.id)) {
            feature.symbol.url = defaultMarkerImage
          }
        } else if (state.queryShowStyle.showMode === 'featureHighlight') {
          // 要素高亮模式下，那么对于选择的要素，要高亮显示，未选择的，采用默认样式
          if (selectedFeatureIds.includes(feature.id)) {
            _setFeatureHighlightStyle(feature)
          } else if (featureIds.includes(feature.id)) {
            _setFeatureDefaultStyle(feature)
          }
        }
      })
    }
  }

  /**
   * 打开弹窗
   */
  function _openPopup(feature, longitude, latitude, xoffset, yoffset) {
    // 如果有已经打开的气泡框先进行关闭
    _closePopup()

    const payload = {
      layer: props.layerParams.layer,
      feature,
      popupOptions: {
        component: state.queryShowStyle.popupStyle.component,
        anchor: state.queryShowStyle.popupStyle.anchor,
        nameWidth: state.queryShowStyle.popupStyle.nameWidth,
        valueWidth: state.queryShowStyle.popupStyle.valueWidth,
        prevent: false
      }
    }

    // 发送弹窗前事件
    emit('beforePopupOpen', payload)

    // 如果响应者阻止了弹窗，则不创建弹窗
    if (!payload.popupOptions.prevent) {
      popup = createMapPopup(
        viewState.engine,
        viewState.engineContext,
        {
          longitude,
          latitude
        },
        {
          anchor: payload.popupOptions.anchor,
          offset: [xoffset, yoffset],
          content: payload.popupOptions.component || AttributeTablePopup,
          props: {
            feature,
            nameWidth: payload.popupOptions.nameWidth,
            valueWidth: payload.popupOptions.valueWidth
          }
        },
        componentInstance
      )
      popup.openPopup()
    }
  }

  /**
   * 关闭弹窗
   */
  function _closePopup() {
    if (popup) {
      popup.closePopup()
      popup = null
    }

    emit('afterPopupClosed', { layer: props.layerParams.layer })
  }

  /**
   * 当要素未被选中时选择其为不可见状态
   */
  function _setFeatureInvisibleIfNotSelected(feature) {
    // 判断是否处于高亮勾选中的要素
    if (state.hightlightSelection) {
      const isSelected = state.selection.find(item => item.id === feature.id)

      if (!isSelected) {
        feature.visible = false
      }
    } else {
      feature.visible = false
    }
  }

  /**
   * 当要素未被选中时选择其为默认样式
   */
  function _setFeatureDefaultStyleIfNotSelected(feature) {
    // 判断是否处于选择中
    const isSelected = state.selection.find(item => item.id === feature.id)

    if (!isSelected) {
      _setFeatureDefaultStyle(feature)
    }
  }

  /**
   * 当标注被选中时弹窗
   *
   * @param hitTestResult 命中结果
   */
  function _popupWhenHitTestMarker(hitTestResult) {
    if (hitTestResult.length > 0) {
      const graphicInfo = hitTestResult.find(graphicInfo => {
        if (graphicInfo.graphic && typeof graphicInfo.graphic.id === 'string') {
          return markerIds.includes(graphicInfo.graphic.id)
        }

        return false
      })

      if (graphicInfo) {
        // 获取到要素
        const featureId = graphicInfo.graphic.id.split('_marker')[0]
        const feature = graphicsLayer.findGraphicById(featureId)

        if (feature) {
          // 一定要是本图层中存在的要素
          // 弹窗显示需要经纬度坐标，将geometry对象转为经纬度坐标系
          const geometry = _getLatLngGeometry(graphicInfo.graphic.geometry)
          _openPopup(
            feature,
            geometry.coordinates[0],
            geometry.coordinates[1],
            0,
            -state.queryShowStyle.markerStyle.height
          )

          return
        }
      }
    }

    _closePopup()
  }

  /**
   * 当要素被选中时弹窗
   * @param hitTestResult 命中结果
   */
  function _popupWhenHitTestFeature(hitTestResult) {
    if (hitTestResult.length > 0) {
      const graphicInfo = hitTestResult.find(graphicInfo => {
        if (graphicInfo.graphic && typeof graphicInfo.graphic.id === 'string') {
          return featureIds.includes(graphicInfo.graphic.id)
        }

        return false
      })

      if (graphicInfo) {
        const feature = graphicsLayer.findGraphicById(graphicInfo.graphic.id)

        if (feature) {
          // 一定要是本图层中存在的要素
          let center = _calcGeometryLabelPoint(feature.geometry)
          // 弹窗显示需要经纬度坐标，将geometry对象转为经纬度坐标系
          center = _getLatLngGeometry(center)

          // 如果不是同一个要素，则处理
          if (!preFeature || preFeature.id !== feature.id) {
            _openPopup(feature, center.coordinates[0], center.coordinates[1], 0, 0)

            if (preFeature && preFeature.id !== feature.id) {
              _setFeatureDefaultStyleIfNotSelected(preFeature)
            }

            // 保存
            preFeature = feature
            // 高亮
            _setFeatureHighlightStyle(feature)

            return
          }
        }
      }
    }

    // 关闭弹窗
    _closePopup()

    // 如果之前的要素未被选择高亮则需要设置为默认样式
    if (preFeature) {
      _setFeatureDefaultStyleIfNotSelected(preFeature)
      preFeature = null
    }
  }

  /**
   * 当标注被选中时高亮要素
   * @param hitTestResult 命中结果
   */
  function hightlightWhenHitTestMarker(hitTestResult) {
    if (hitTestResult.length > 0) {
      // 查找是否拾取到marker
      const graphicInfo = hitTestResult.find(graphicInfo => {
        if (graphicInfo.graphic && typeof graphicInfo.graphic.id === 'string') {
          return graphicInfo.graphic.id.endsWith('_marker')
        }

        return false
      })

      // 拾取到marker进行高亮对应的feature
      if (graphicInfo) {
        const featureId = graphicInfo.graphic.id.split('_marker')[0]
        const feature = graphicsLayer.findGraphicById(featureId)

        if (feature) {
          // 一定要是本图层中存在的要素
          // 如果不是同一个要素，则处理
          if (!preFeature || preFeature.id !== feature.id) {
            if (preFeature && preFeature.id !== feature.id) {
              _setFeatureInvisibleIfNotSelected(preFeature)
            }

            // 保存
            preFeature = feature
            // 显示
            if (!feature.visible) {
              feature.visible = true
            }
          }
          return
        }
      }
    }

    // 移出时取消高亮
    if (preFeature) {
      _setFeatureInvisibleIfNotSelected(preFeature)
      preFeature = null
    }
  }

  // 组件激活事件
  async function _activated() {
    // 添加地图上的图形
    await _addQueryGraphics()

    // 更新选择项样式
    _updateSelectionStyle()

    // 添加鼠标事件
    _addMouseEventListener()

    // 如果开启了范围过滤，需要监听地图范围过滤
    if (state.filterWithMap) {
      _addViewChangeEventListener()
    }
  }

  // 组件失活事件
  function _deactivated() {
    // 移除地图上的图形和弹窗
    _clearQueryGraphics()

    // 移除鼠标事件
    _removeMouseEventListener()
    // 移除地图视图改变事件监听器
    _removeViewChangeEventListener()
  }

  return {
    ...toRefs(state),
    isFullscreen,
    // 下面是计算属性
    hightlightable,
    visibleColumns,
    selectedRowKeys,
    columnSelectIndeterminate,
    isColumnAllSelected,
    selectedDescription,
    // 下面是方法
    filterAttributes,
    showPaginationTotal,
    handlePaginationShowSizeChange,
    handlePaginationChange,
    handleSelectChange,
    handleRowClick,
    handleRowDbClick,
    handleShowModeClick,
    handleExportMenuClick,
    handleRefreshClick,
    handleColumnAllSelectChange,
    handleResetColumns,
    handleFilterWithMapChange,
    handleHightlightSelectionChange,
    handleZoomTo,
    handleClearSelection,
    handleToggleScreen,
    handleClose,
    handleFilterSubmit,
    handleFilterReset
  }
}
