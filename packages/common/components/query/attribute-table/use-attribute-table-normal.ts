import { computed, onMounted, onUnmounted, reactive, toRefs, watch } from 'vue'
import type { SetupContext } from 'vue'
import type { AttributeTableNormalProps, AttributeTableNormalEmits } from './types'
import { deepClone, getAttributeTableQueryInfo } from '@mapgis/webclient-vue3-common-utils'
import { useView } from '@mapgis/webclient-vue3-common-hooks'
import { useFullscreen } from '@vueuse/core'
import dayjs from 'dayjs'
// import { Color, SimpleMarkerSymbol, SimpleLineSymbol, SimpleFillSymbol } from '@mapgis/webclient-common'

export const useAttributeTableNormal = (
  props: AttributeTableNormalProps,
  emit: SetupContext<AttributeTableNormalEmits>['emit'],
  attributeContainerRef,
  attributeTableContentRef
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'props' and 'emit' variable starts being actually used in the future, please remove them.
  void props
  void emit

  const { map, zondy } = useView()
  const { LayerType } = zondy.enum

  const { toggle, isFullscreen } = useFullscreen(attributeContainerRef)

  const state = reactive({
    style: props.style,
    // 属性表名称
    attributeTableTitle: '',
    // 属性表加载状态
    loading: false,
    // 属性表rowKey
    rowKey: '',
    // 属性表展示的列
    columns: [],
    // 属性表初始展示的列
    columnsCache: [],
    // 属性表展示数据
    attributeTableData: [],
    // 属性表选中行的rowKey列表
    selectedRowKeys: [],
    // 属性表分页器参数
    pagination: {
      current: 1,
      pageSize: 10,
      total: 0,
      pageSizeOptions: ['5', '10', '20', '30', '50']
    }
  })

  // 属性表查询信息
  let attributeTableQueryInfo

  // graphicsLayer图层
  let graphicsLayer

  // 当前属性表已勾选的数量
  const selectedRowNum = computed(() => {
    return state.selectedRowKeys.length
  })

  // 监听layerParams变化
  watch(
    () => props.layerParams,
    () => {
      _queryBaseInfo()
      _query()
    }
  )

  // 监听queryOtherOptions变化
  watch(
    () => props.queryOtherOptions,
    () => {
      _queryBaseInfo()
      _query()
    }
  )

  // 组件加载完毕事件
  onMounted(() => {
    _queryBaseInfo()
    _query()
  })

  onUnmounted(() => {
    _clear()
  })

  /**
   * 清除属性表勾选
   */
  function handleClearSelectClick() {
    attributeTableContentRef.value.clearSelectRowKeys()
  }

  /**
   * 属性表刷新事件
   */
  function handleRefreshAttributeTable() {
    _query()
  }

  /**
   * 属性表展示列重置事件
   */
  function handleResetColumns() {
    state.columns = Object.assign(state.columns, deepClone(state.columnsCache))
  }

  /**
   * 属性表是否全屏展示
   */
  function handleFullscreenChange() {
    toggle()
  }

  /**
   * 属性表勾选变化事件
   * @param selectedRowKeys 选中的rowKeys
   * @param selectedRows 选中的行
   */
  function handleSelectedRowsChange(selectedRowKeys, _selectedRows) {
    state.selectedRowKeys = selectedRowKeys
  }

  /**
   * 表格行单击事件
   * @param row 当前单击的行信息
   */
  // TODO
  function handleRowOnClick(row) {
    console.log(row)
  }

  /**
   * 表格行双击事件
   * @param row 当前单击的行信息
   */
  // TODO
  function handleRowOnDbClick(row) {
    console.log(row)
  }

  /**
   * 分页参数发生变化事件
   */
  function handlePageChange() {
    _query()
  }

  /**
   * 属性表查询基本信息
   */
  function _queryBaseInfo() {
    _getAttributeTableQueryInfo()

    const { queryLayerType } = attributeTableQueryInfo

    switch (queryLayerType) {
      case LayerType.IGSFeature:
        _setAttributeTableBaseInfoForIGSFeature()
        break
      case LayerType.IGSMapImage:
      case LayerType.ArcGISMapImage:
        _setAttributeTableBaseInfoForMapImage()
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
    state.loading = true
    const { queryServer, queryMethodName, queryOptions } = attributeTableQueryInfo
    const {
      pagination: { current, pageSize }
    } = state

    const queryFeatureOptions = { ...queryOptions }
    // 处理分页参数
    if (queryFeatureOptions.resultOffset && queryFeatureOptions.resultRecordCount) {
      queryFeatureOptions.resultOffset = current
      queryFeatureOptions.resultRecordCount = pageSize
    }

    if (queryFeatureOptions.page && queryFeatureOptions.pageCount) {
      queryFeatureOptions.page = current
      queryFeatureOptions.pageCount = pageSize
    }

    const queryData = await queryServer[queryMethodName](queryFeatureOptions)
    state.attributeTableData = queryData?.data?.featureSet?.features
    state.loading = false
    _addMarkers()
  }

  /**
   * 获取属性表查询参数
   */
  function _getAttributeTableQueryInfo() {
    const { layerParams, queryOtherOptions } = props
    // 如果有sublayers，不进行处理
    const { layer, sublayers } = layerParams
    if (sublayers && sublayers.length) {
      return
    }
    // @ts-ignore
    state.rowKey = _getRowKey(layer.layer || layer)
    attributeTableQueryInfo = getAttributeTableQueryInfo(layerParams, queryOtherOptions)
  }

  /**
   * 设置要素服务类型图层的属性表信息
   */
  async function _setAttributeTableBaseInfoForIGSFeature() {
    const { queryServer, queryMethodName, queryOptions } = attributeTableQueryInfo
    const queryCountOptions = { ...queryOptions, returnCountOnly: true }
    const queryData = await queryServer[queryMethodName](queryCountOptions)
    const featureInfos = queryData?.data?.featureInfos[0]
    const { FldAlias, FldName, FldType, FldNumber, TotalCount } = featureInfos
    // 设置分页总数
    state.pagination.total = TotalCount ?? 0
    // 设置表头信息
    state.columns = FldAlias.map((field, index) => {
      const column: any = {
        title: field || FldName[index],
        key: FldName[index],
        dataIndex: FldName[index],
        align: 'left',
        ellipsis: true,
        visible: true
      }
      // 如果数量超过10设置宽度
      if (FldNumber > 10) {
        column.width = 180
      }
      const sortable = !['GEOMETRY', 'STRING'].includes(FldType[index].toUpperCase())
      if (sortable) {
        column.sorter = (a, b) => _sorterFunciton(a[column.dataIndex], b[column.dataIndex], FldType[index])
      }
      return column
    })
    // 克隆初始列数据
    state.columnsCache = deepClone(state.columns)
  }

  /**
   * 设置地图文档类型图层的属性表信息
   */
  async function _setAttributeTableBaseInfoForMapImage() {
    const {
      layerParams: { layer }
    } = props
    const { queryServer, queryMethodName, queryOptions } = attributeTableQueryInfo
    const queryCountOptions = { ...queryOptions, returnCountOnly: true }
    const queryData = await queryServer[queryMethodName](queryCountOptions)
    // 设置分页总数
    state.pagination.total = queryData?.data?.count ?? 0
    // 设置表头信息,直接从layer对象上获取
    const { fields } = layer as any
    // 设置表头信息
    state.columns = fields.map(field => {
      const column: any = {
        title: field.alias || field.name,
        key: field.name,
        dataIndex: field.name,
        align: 'left',
        ellipsis: true,
        visible: true
      }
      // 如果数量超过10设置宽度
      if (fields.length > 10) {
        column.width = 180
      }
      const sortable = !['GEOMETRY', 'STRING'].includes(field.type.toUpperCase())
      if (sortable) {
        column.sorter = (a, b) => _sorterFunciton(a[column.dataIndex], b[column.dataIndex], field.type)
      }
      return column
    })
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
   * 添加marker点
   */
  function _addMarkers() {
    if (!graphicsLayer) {
      graphicsLayer = new zondy.layer.GraphicsLayer()
      map.add(graphicsLayer)
    }
    // const addFeatures = state.attributeTableData.map(feature => feature)
    // graphicsLayer.addMany(_setFeatureStyle(addFeatures))
  }

  // function getFeatureCenter(feature) {
  //   const { geometry } = feature
  //   let center = []
  //   switch (geometry.type) {
  //     case 'Point':
  //       center = geometry.coordinates
  //       break
  //     case 'LineString':
  //       const a = Math.floor(geometry.coordinates.length / 2)
  //       center = geometry.coordinates[a]
  //       break
  //     case 'Polygon':
  //       center = _getCenterOfGravityPoint(geometry.coordinates[0])
  //       break
  //     case 'MultiPolygon':
  //       const coordinates = geometry.coordinates
  //       const centers = []
  //       for (let i = 0; i < coordinates.length; i += 1) {
  //         const tempCenter = _getCenterOfGravityPoint(coordinates[i][0])
  //         if (tempCenter) {
  //           centers.push(tempCenter)
  //         }
  //       }
  //       centers.push(centers[0])
  //       center = centers[0]
  //       if (centers.length === 3) {
  //         center = [(centers[0][0] + centers[1][0]) / 2, (centers[0][1] + centers[1][1]) / 2]
  //       } else if (centers.length > 3) {
  //         center = _getCenterOfGravityPoint(centers)
  //       }
  //       break
  //     default:
  //       break
  //   }
  //   return center
  // }

  /**
   * 获取多边形重心
   * @param lnglats 多边形坐标点
   * @returns
   */
  // function _getCenterOfGravityPoint(lnglats) {
  //   let area = 0.0 // 多边形面积
  //   let Gx = 0.0
  //   let Gy = 0.0 // 重心的x、y
  //   for (let i = 1; i <= lnglats.length; i += 1) {
  //     const iLat = lnglats[i % lnglats.length][1]
  //     const iLng = lnglats[i % lnglats.length][0]
  //     const nextLat = lnglats[i - 1][1]
  //     const nextLng = lnglats[i - 1][0]
  //     const temp = (iLat * nextLng - iLng * nextLat) / 2.0
  //     area += temp
  //     Gy += (temp * (iLat + nextLat)) / 3.0
  //     Gx += (temp * (iLng + nextLng)) / 3.0
  //   }
  //   return [Gx / area, Gy / area]
  // }

  /**
   * 设置feature样式
   * @param addFeatures 设置样式的feature对象
   */
  // function _setFeatureStyle(addFeatures) {
  //   const { style } = state

  //   addFeatures.forEach(feature => {
  //     const { geometry } = feature
  //     let symbol
  //     switch (geometry.type) {
  //       case 'Point':
  //         symbol = new SimpleMarkerSymbol({
  //           color: new Color.fromColor(style.pointColor),
  //           size: style.pointSize
  //         })
  //         break
  //       case 'LineString':
  //         symbol = new SimpleLineSymbol({
  //           color: new Color.fromColor(style.lineColor),
  //           width: style.lineWidth,
  //           style: style.lineStyle
  //         })
  //         break
  //       case 'Polygon':
  //       case 'MultiPolygon':
  //         symbol = new SimpleFillSymbol({
  //           color: new Color.fromColor(style.fillColor),
  //           outline: new SimpleLineSymbol({
  //             color: new Color.fromColor(style.lineColor),
  //             width: state.style.lineWidth,
  //             style: state.style.lineStyle
  //           })
  //         })
  //         break
  //       default:
  //         break
  //     }
  //     feature.symbol = symbol
  //   })
  // }

  /**
   * 组件销毁时清除地图上的交互
   */
  function _clear() {
    // 移除graphicsLayer图层
    if (graphicsLayer) {
      map.remove(graphicsLayer)
    }
  }

  return {
    ...toRefs(state),
    isFullscreen,
    selectedRowNum,
    handleClearSelectClick,
    handleRefreshAttributeTable,
    handleResetColumns,
    handleFullscreenChange,
    handleSelectedRowsChange,
    handleRowOnClick,
    handleRowOnDbClick,
    handlePageChange
  }
}
