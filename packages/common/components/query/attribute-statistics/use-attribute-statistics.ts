import {
  computed,
  nextTick,
  onDeactivated,
  onMounted,
  onUnmounted,
  reactive,
  toRefs,
  watch,
  watchEffect,
  shallowRef
} from 'vue'
import type { SetupContext } from 'vue'
import type { AttributeStatisticsProps, AttributeStatisticsEmits } from './types'
import { useView } from '@mapgis/webclient-vue3-common-hooks'
import type { LayerService } from '@mapgis/webclient-vue3-common-utils'
import { findLayerByIdAsync, isSublayer, createLayerService } from '@mapgis/webclient-vue3-common-utils'
import { generateColorSequence, getCSSVar } from '@mapgis/webclient-vue3-ui-utils'
import * as echarts from 'echarts'
import { saveAs } from 'file-saver'
import json2csv from 'json2csv/dist/json2csv.umd'
import chartOptions from './statistics-chart-options'

export const useAttributeStatistics = (
  props: AttributeStatisticsProps,
  emit: SetupContext<AttributeStatisticsEmits>['emit'],
  layerSelectRef
) => {
  const { zondy, map } = useView()
  const { LayerType, SubLayerType, StatisticType } = zondy.enum

  const state = reactive({
    // 选择的图层ID
    selectedLayerId: '',
    // 图层ID
    layerId: props.layerId,
    // 子图层ID
    sublayerId: props.sublayerId,
    // 当前进行属性统计的图层
    attributeStatisticsLayerLayer: null,
    // 字段列表
    fields: [],
    // 图层类型列表
    layerTypes: [LayerType.ArcGISMapImage, LayerType.IGSMapImage, LayerType.IGSFeature],
    // 子图层类型列表
    sublayerTypes: [SubLayerType.ArcGISMapImageSub, SubLayerType.IGSMapImageSub],
    // 分组字段
    groupField: props.groupField,
    // 统计字段表格数据
    statisticsFieldTableData: [],
    // 分组模式
    groupMode: props.groupMode,
    // 分组模式为分类分段时的分组数量
    rangeNum: props.rangeNum,
    // 统计字段
    statisticsFields: props.statisticsFields,
    // 统计方式
    statisticsType: props.statisticsType,
    // 统计字段颜色显示区间
    statisticsFieldColorRange: props.statisticsFieldColorRange,
    // 是否显示统计结果
    showStatisticsResult: false,
    // 统计结果显示类型 chart | dataView
    statisticsResultShowType: 'chart',
    // 统计结果表格表头
    statisticsResultTableColumns: [],
    // 统计结果表格数据
    statisticsResultTableData: []
  })

  // 当前进行属性统计的图层
  const attributeStatisticsLayerLayer = shallowRef(props.layer)

  // 图层服务
  let layerService: LayerService
  // 统计结果图表
  let statisticsChart = null

  // 统计字段信息表头
  const statisticsFieldTableColumn = [
    {
      title: '字段',
      align: 'center',
      dataIndex: 'field',
      ellipsis: true,
      key: 'field'
    },
    {
      title: '颜色',
      align: 'center',
      dataIndex: 'color',
      ellipsis: true,
      key: 'color',
      scopedSlots: { customRender: 'color' }
    }
  ]

  // 分组模式
  const groupModeOptions = [
    {
      label: '一值一类',
      value: 'unique'
    },
    {
      label: '分段分类',
      value: 'range'
    }
  ]

  // 统计方式
  const statisticsTypeOptions = [
    {
      label: '求和',
      value: StatisticType.functionSum
    },
    {
      label: '平均值',
      value: StatisticType.functionAvg
    },
    {
      label: '最大值',
      value: StatisticType.functionMax
    },
    {
      label: '最小值',
      value: StatisticType.functionMin
    },
    {
      label: '计数',
      value: StatisticType.functionCount
    },
    {
      label: '方差',
      value: StatisticType.functionVariance
    },
    {
      label: '离差',
      value: StatisticType.functionStandardDeviation
    }
  ]

  // 属性统计的图层名
  const attributeStatisticsLayerTitlePair = computed(() => {
    if (attributeStatisticsLayerLayer.value) {
      if (isSublayer(attributeStatisticsLayerLayer.value, zondy)) {
        return {
          title: attributeStatisticsLayerLayer.value.title,
          tip: `${attributeStatisticsLayerLayer.value.layer.title}/${attributeStatisticsLayerLayer.value.title}`
        }
      } else {
        return {
          title: attributeStatisticsLayerLayer.value.title,
          tip: attributeStatisticsLayerLayer.value.title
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

  // 统计按钮是否可点击
  const canStatistics = computed(() => {
    const { groupField, groupMode, statisticsFields, statisticsType } = state
    return attributeStatisticsLayerLayer.value && groupField && groupMode && statisticsFields.length && statisticsType
  })

  // 是否显示分段数选项
  const showRangeNum = computed(() => {
    return state.groupMode === 'range'
  })

  // 是否显示统计图
  const showStatisticsChart = computed(() => {
    return state.statisticsResultShowType === 'chart'
  })

  // 是否显示统计数据视图
  const showStatisticsDataView = computed(() => {
    return state.statisticsResultShowType === 'dataView'
  })

  // 监听layerId、sublayerId的变化
  watch([() => props.layerId, () => props.sublayerId], () => {
    _init()
  })

  // 监听props.layer属性发生变化
  watch(
    () => props.layer,
    () => {
      attributeStatisticsLayerLayer.value = props.layer
      _init()
    }
  )

  watchEffect(async () => {
    // 清除上一次的记录
    _clearLastRecord()
    if (!attributeStatisticsLayerLayer.value) {
      return
    }

    // 图层服务创建
    layerService = createLayerService(attributeStatisticsLayerLayer.value)

    // 获取字段信息
    state.fields = await layerService.getFields()

    emit('layerChange')
  })

  watch(
    () => [
      props.groupField,
      props.groupMode,
      props.rangeNum,
      props.statisticsFields,
      props.statisticsType,
      props.statisticsFieldColorRange
    ],
    () => {
      state.groupField = props.groupField
      state.groupMode = props.groupMode
      state.rangeNum = props.rangeNum
      state.statisticsFields = [...props.statisticsFields]
      state.statisticsType = props.statisticsType
      state.statisticsFieldColorRange = [...props.statisticsFieldColorRange]

      // 返回统计设置页面
      handleReturnStatisticsSetting()
    }
  )

  watch(
    () => [state.statisticsFields, state.fields],
    () => {
      const colors = generateColorSequence(
        state.statisticsFieldColorRange.join(','),
        1.0,
        state.statisticsFields.length
      )

      state.statisticsFieldTableData = state.statisticsFields.map((statisticsField, index) => {
        return {
          field: _getFieldDisplayName(statisticsField),
          color: colors[index]
        }
      })
    },
    {
      immediate: true
    }
  )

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
   * 开始统计
   */
  async function statistics() {
    state.showStatisticsResult = true

    await nextTick()
    const outStatistics = state.statisticsFields.map(statisticsField => {
      return {
        statisticType: state.statisticsType,
        onStatisticField: statisticsField,
        outStatisticFieldName: `${_getFieldDisplayName(statisticsField)}统计结果`
      }
    })
    const statisticsOptions = {
      outStatistics,
      groupFields: state.groupField
    }
    const queryResult = await layerService.queryStatistics(statisticsOptions)
    const statisticsResult = _getStatisticsResult(queryResult)

    if (statisticsResult) {
      // 初始化统计图表
      _statisticsChartInit(statisticsResult.data)
      // 初始化统计数据视图
      _statisticsDataViewInit(statisticsResult.dataset)
    }
  }

  /**
   * 清除状态
   */
  function clearState() {}

  /**
   * 图层选择器change事件
   */
  function handleLayerSelectChange() {
    attributeStatisticsLayerLayer.value = layerSelectRef.value.getSelectLayers()[0]
    _init()

    // 图层切换后重新初始化
    state.groupField = undefined
    state.groupMode = undefined
    state.statisticsType = undefined
    state.statisticsFields = []
    state.statisticsFieldTableData = []
  }

  /**
   * 返回统计设置面板
   */
  function handleReturnStatisticsSetting() {
    // 销毁统计数据
    _destroyStatisticsData()
    // 统计显示切换到图表
    state.statisticsResultShowType = 'chart'
    state.showStatisticsResult = false
  }

  /**
   * 导出菜单点击事件
   * @param {Object} param 菜单参数
   */
  function handleExportMenuClick({ key }) {
    switch (key) {
      case 'json':
        _exportJson()
        break
      case 'csv':
        _exportCsv()
        break
    }
  }

  /**
   * 初始化获取图层
   */
  function _init() {
    // 如果有layer对象则直接使用
    if (!attributeStatisticsLayerLayer.value) {
      findLayerByIdAsync({
        layerId: props.layerId,
        sublayerId: props.sublayerId,
        map,
        callback: layer => {
          attributeStatisticsLayerLayer.value = layer
        }
      })
    }
  }

  /**
   * 获取统计结果
   * @param queryResult 查询结果
   * @returns 统计结果
   */
  function _getStatisticsResult(queryResult) {
    if (!queryResult) {
      return null
    }

    const { groupField, groupMode, rangeNum, statisticsFields, statisticsType } = state

    let statisticsResultData
    const resultData = []
    const resultDataset = []

    statisticsFields.forEach(statisticsField => {
      const data = {}

      queryResult.forEach(feature => {
        data[feature.attributes[groupField]] = feature.attributes[`${_getFieldDisplayName(statisticsField)}统计结果`]
      })

      resultData.push(data)
    })

    if (groupMode === 'unique') {
      statisticsResultData = resultData
    } else {
      statisticsResultData = resultData.map(item => {
        const keys = Object.keys(item).map(Number)
        const max = Math.max(...keys)
        const min = Math.min(...keys)
        const num = (max - min) / rangeNum
        const limistArr: any = []
        const dataObjPart = {}

        for (let index = 1; index <= rangeNum; index++) {
          const arr1 = Number(keys[0]) + (index - 1) * num
          const arr2 = Number(keys[0]) + index * num
          limistArr.push([arr1, arr2])
        }

        for (let index = 0; index < limistArr.length; index++) {
          const limits = limistArr[index]
          const arr: any = []
          for (const key in item) {
            if (index === limistArr.length - 1) {
              if (Number(key) >= limits[0] && Number(key) <= limits[1]) {
                arr.push(Number(item[key]))
              }
            } else {
              if (Number(key) >= limits[0] && Number(key) < limits[1]) {
                arr.push(Number(item[key]))
              }
            }
          }
          let res
          if (arr.length > 0) {
            if ([StatisticType.functionSum, StatisticType.functionCount].includes(statisticsType)) {
              res = arr.reduce((item, sum) => {
                return item + sum
              }, 0)
            } else if (statisticsType === StatisticType.functionMax) {
              res = Math.max(...arr)
            } else if (statisticsType === StatisticType.functionMin) {
              res = Math.min(...arr)
            }
          } else {
            res = 0
          }
          dataObjPart[limits] = res
        }
        return dataObjPart
      })
    }

    resultDataset.push([
      `${_getFieldDisplayName(groupField)}(分组)`,
      ...statisticsFields.map(statisticsField => {
        return _getFieldDisplayName(statisticsField)
      })
    ])
    const keys = Object.keys(statisticsResultData[0])
    const items = keys.map(key => {
      return [
        key,
        ...statisticsResultData.map(item => {
          return item[key]
        })
      ]
    })

    resultDataset.push(...items)
    return { data: statisticsResultData, dataset: resultDataset }
  }

  /**
   * 清除上一个图层的统计记录
   */
  function _clearLastRecord() {
    state.fields = []
    layerService = null

    // 返回统计设置页面
    handleReturnStatisticsSetting()
  }

  /**
   * 获取字段显示名称
   * @param fieldName 字段名称
   * @returns 字段显示名称
   */
  function _getFieldDisplayName(fieldName) {
    const findField = state.fields.find(field => field.name === fieldName)

    if (!findField) return fieldName
    return findField.alias || findField.name
  }
  /**
   * 初始化统计图表
   * @param echartData 图表数据
   */
  function _statisticsChartInit(echartData) {
    if (statisticsChart) {
      statisticsChart.dispose()
      statisticsChart = null
    }

    statisticsChart = echarts.init(document.getElementById('attributeStatisticsChart'))
    const statisticsChartOptions = chartOptions(getCSSVar('--mapgis-color-text'), getCSSVar('--mapgis-color-border'))

    statisticsChartOptions.color = state.statisticsFieldTableData.map(item => item.color)
    statisticsChartOptions.xAxis.data = Object.keys(echartData[0])
    statisticsChartOptions.xAxis.title = state.groupField

    const keys = Object.keys(echartData[0])
    for (let n = 0; n < state.statisticsFields.length; n++) {
      const option = {
        type: 'bar',
        barMaxWidth: 30,
        data: keys.map(key => {
          return echartData[n][key]
        }),
        name: _getFieldDisplayName(state.statisticsFields[n])
      }
      statisticsChartOptions.series[n] = option
      statisticsChartOptions.legend.data = state.statisticsFields.map(statisticsField =>
        _getFieldDisplayName(statisticsField)
      )
      if (keys.length > 10) {
        statisticsChartOptions.dataZoom = [
          {
            type: 'slider',
            show: true,
            xAxisIndex: [0],
            left: '15%',
            right: '5%',
            start: 60,
            end: 70, // 初始化滚动条
            bottom: 30,
            height: 8,
            realtime: true,
            showDetail: false,
            zoomLock: true
          }
        ]
      } else {
        statisticsChartOptions.dataZoom = []
      }
    }

    statisticsChart.setOption(statisticsChartOptions, true)
    statisticsChart.resize()
  }

  /**
   * 初始化数据视图
   * @param dataset 数据集
   */
  function _statisticsDataViewInit(dataset) {
    // 组装表头
    dataset[0].forEach(item => {
      const column = {
        title: item,
        dataIndex: item,
        align: 'center',
        key: item,
        ellipsis: true,
        width: 100
      }
      state.statisticsResultTableColumns.push(column)
    })

    // 组装表格数据
    for (let i = 1; i < dataset.length; i += 1) {
      const datasetRow = dataset[i]
      const tableRow = {}

      for (let j = 0; j < state.statisticsResultTableColumns.length; j += 1) {
        const col = state.statisticsResultTableColumns[j]
        tableRow[col.dataIndex] = datasetRow[j]
      }
      state.statisticsResultTableData.push(tableRow)
    }
  }

  /**
   * 销毁统计数据
   */
  function _destroyStatisticsData() {
    // 清除echarts图
    if (statisticsChart) {
      statisticsChart.dispose()
      statisticsChart = null
    }
    // 清除数据视图
    state.statisticsResultTableColumns = []
    state.statisticsResultTableData = []
  }

  /**
   * 导出JSON
   */
  async function _exportJson() {
    const datetime = Date.now()
    const exportData = state.statisticsResultTableData.map(item => item)
    const blob = new Blob([JSON.stringify({ data: exportData })])
    await saveAs(blob, `staticResult_${datetime}.json`)
  }

  /**
   * 导出CSV
   */
  async function _exportCsv() {
    const datetime = Date.now()
    const exportData = state.statisticsResultTableData.map(item => item)
    const csvData = json2csv.parse(exportData)
    const blob = new Blob([`\uFEFF${csvData}`], {
      type: 'text/plain;charset=utf-8;'
    })
    await saveAs(blob, `staticResult_${datetime}.csv`)
  }

  return {
    ...toRefs(state),
    // 下面是普通数据
    statisticsFieldTableColumn,
    groupModeOptions,
    statisticsTypeOptions,
    // 下面是计算属性
    showLayerSelect,
    attributeStatisticsLayerTitlePair,
    canStatistics,
    showRangeNum,
    showStatisticsChart,
    showStatisticsDataView,
    // 下面是方法
    statistics,
    clearState,
    handleLayerSelectChange,
    handleReturnStatisticsSetting,
    handleExportMenuClick
  }
}
