import { computed, nextTick, onMounted, reactive, toRefs, watch, watchEffect } from 'vue'
import type { SetupContext } from 'vue'
import type { AttributeStatisticsProps, AttributeStatisticsEmits } from './types'
import { useView } from '@mapgis/webclient-vue3-common-hooks'
import type { LayerService } from '@mapgis/webclient-vue3-common-utils'
import { findLayerByIdAsync, isSublayer, createLayerService } from '@mapgis/webclient-vue3-common-utils'
import * as echarts from 'echarts'
import { saveAs } from 'file-saver'
import json2csv from 'json2csv/dist/json2csv.umd'
import chartOptions from './statistics-chart-optons'

export const useAttributeStatistics = (
  props: AttributeStatisticsProps,
  emit: SetupContext<AttributeStatisticsEmits>['emit'],
  layerSelectRef
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'props' and 'emit' variable starts being actually used in the future, please remove them.
  void props
  void emit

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
    // 图层类型列表
    layerTypes: [LayerType.ArcGISMapImage, LayerType.IGSMapImage, LayerType.IGSFeature],
    // 子图层类型列表
    sublayerTypes: [SubLayerType.ArcGISMapImageSub, SubLayerType.IGSMapImageSub],
    // 分组字段
    groupField: props.initGroupField,
    // 统计字段信息
    fieldData: [],
    // 统计字段表格数据
    statisticsFieldTableData: [],
    // 分组模式
    groupMode: props.initGroupMode,
    // 分组模式为分类分段时的分组数量
    rangeNum: props.initRangeNum,
    // 统计字段
    statisticsField: props.initStatisticsField,
    // 统计方式
    statisticsType: props.initStatisticsType,
    // 统计字段颜色显示区间
    statisticsFieldColorRange: props.statisticsFieldColorRange,
    // 是否显示统计结果
    showStatisticsResult: false,
    // 统计结果显示类型 chart | dataView
    showStatisticsResultType: 'chart',
    // 统计结果表格表头
    statisticsResultTableColumns: [],
    // 统计结果表格数据
    statisticsResultTableData: []
  })

  // 图层服务
  let layerService: LayerService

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
  const groupModeData = [
    {
      label: '一值一类',
      value: 'single'
    },
    {
      label: '分段分类',
      value: 'range'
    }
  ]

  // 统计方式
  const statisticsTypeData = [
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

  // 统计结果图表
  let statisticsChart = null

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

  // 数据图层的图层名
  const attributeStatisticsLayerTitlePair = computed(() => {
    const { attributeStatisticsLayerLayer } = state

    if (attributeStatisticsLayerLayer) {
      if (isSublayer(attributeStatisticsLayerLayer, zondy)) {
        return {
          title: attributeStatisticsLayerLayer.title,
          tip: `${attributeStatisticsLayerLayer.layer.title}/${attributeStatisticsLayerLayer.title}`
        }
      } else {
        return {
          title: attributeStatisticsLayerLayer.title,
          tip: attributeStatisticsLayerLayer.title
        }
      }
    }

    return null
  })

  // 是否显示分段数选项
  const showRangeNum = computed(() => {
    return state.groupMode === 'range'
  })

  // 统计按钮是否可点击
  const canStatistics = computed(() => {
    const { attributeStatisticsLayerLayer, groupField, groupMode, statisticsField, statisticsType } = state
    return attributeStatisticsLayerLayer && groupField && groupMode && statisticsField.length && statisticsType
  })

  // 是否显示统计图
  const showStatisticsChart = computed(() => {
    return state.showStatisticsResultType === 'chart'
  })

  // 是否显示统计数据视图
  const showStatisticsDataView = computed(() => {
    return state.showStatisticsResultType === 'dataView'
  })

  // 监听layerId、sublayerId的变化
  watch([() => props.layerId, () => props.sublayerId], () => {
    _init()
  })

  // 监听props.layer属性发生变化
  watch(
    () => props.layer,
    () => {
      state.attributeStatisticsLayerLayer = props.layer
      _init()
    }
  )

  watchEffect(async () => {
    const { attributeStatisticsLayerLayer } = state

    // 清除上一次的记录
    _clearLastRecord()
    if (!attributeStatisticsLayerLayer) {
      return
    }

    // 图层服务创建
    layerService = createLayerService(attributeStatisticsLayerLayer)

    // 获取字段信息
    state.fieldData = await layerService.getFields()
    // 初始化时统计所需条件满足直接执行查询
    _initStatistics()
  })

  onMounted(() => {
    _init()
  })

  /**
   * 清除事件
   */
  function clear() {
    _clearLastRecord()
  }

  /**
   * 图层选择组件值改变事件
   */
  function handleLayerSelectChange() {
    state.attributeStatisticsLayerLayer = layerSelectRef.value.getSelectLayers()[0]
    _init()
  }

  /**
   * 统计字段改变事件
   */
  function handlestatisticsFieldChange() {
    const fieldColors = _gradientColor()
    const fieldLenght = state.statisticsField.length
    const fieldData = []
    for (let i = 0; i < fieldLenght; i += 1) {
      fieldData.push({ field: state.statisticsField[i], color: fieldColors[i] })
    }
    state.statisticsFieldTableData = fieldData
  }

  /**
   * 开始统计
   */
  async function handleStatisticsClick() {
    state.showStatisticsResult = true
    await nextTick()
    const outStatistics = state.statisticsField.map(item => {
      const field = state.fieldData.find(fieldItem => fieldItem.name === item || fieldItem.alias === item)
      return {
        statisticType: state.statisticsType,
        onStatisticField: field.name,
        outStatisticFieldName: `${field.name}统计结果`
      }
    })
    const queryOptions = {
      outStatistics,
      groupFields: state.groupField
    }
    const queryResult = await layerService.queryStatistics(queryOptions)
    const statisticsResult = _getStatisticsResult(queryResult)
    if (statisticsResult) {
      // 初始化统计图表
      _statisticsChartInit(statisticsResult.data)
      // 初始化统计数据视图
      _statisticsDataViewInit(statisticsResult.dataset)
    }
  }

  /**
   * 返回统计面板
   */
  function handleReturnStatistics() {
    // 销毁统计数据
    _destroyStatisticsData()
    // 统计显示切换到图表
    state.showStatisticsResultType = 'chart'
    state.showStatisticsResult = false
  }

  /**
   * 导出菜单点击事件
   * @param {Object} param 菜单参数
   */
  function handleExportMenuClick({ key }) {
    switch (key) {
      case 'jsonData':
        _exportJson()
        break
      case 'csvData':
        _exportCsv()
        break
    }
  }

  /**
   * 初始化时统计所需条件满足直接执行查询
   */
  function _initStatistics() {
    const { initGroupField, initGroupMode, initStatisticsField, initRangeNum, initStatisticsType } = props
    if (initGroupField && initGroupMode && initStatisticsField.length && initStatisticsType) {
      state.groupField = initGroupField
      state.groupMode = initGroupMode
      state.statisticsField = initStatisticsField.map(item => {
        const field = state.fieldData.find(fieldItem => fieldItem.name === item || fieldItem.alias === item)
        return field.alias || field.name
      })
      state.statisticsType = initStatisticsType
      state.rangeNum = initRangeNum
      // 同步统计字段表格
      handlestatisticsFieldChange()
      // 执行统计
      handleStatisticsClick()
    }
  }
  /**
   * 初始化获取图层
   */
  function _init() {
    // 如果有layer对象则直接使用
    if (!state.attributeStatisticsLayerLayer) {
      findLayerByIdAsync({
        layerId: props.layerId,
        sublayerId: props.sublayerId,
        map,
        callback: layer => {
          state.attributeStatisticsLayerLayer = layer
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

    const { groupField, groupMode, rangeNum, statisticsField, statisticsType } = state

    let statisticsResultData
    const resultData = []
    const resultDataset = []

    statisticsField.forEach(field => {
      const data = {}
      const fieldObj = state.fieldData.find(fieldItem => fieldItem.name === field || fieldItem.alias === field)
      queryResult.forEach(feature => {
        data[feature.attributes[groupField]] = feature.attributes[`${fieldObj.name}统计结果`]
      })
      resultData.push(data)
    })

    if (groupMode === 'single') {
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
      `${groupField}(分组)`,
      ...statisticsField.map(field => {
        const fieldObj = state.fieldData.find(fieldItem => fieldItem.name === field || fieldItem.alias === field)
        return fieldObj.name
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
   * 根据字段长度在颜色显示区间生成字段的渐变色
   */
  function _gradientColor() {
    const [start, end] = state.statisticsFieldColorRange
    const fieldLenght = state.statisticsField.length
    if (fieldLenght === 0) return []
    if (fieldLenght === 1) return [start]
    if (fieldLenght === 2) return [start, end]

    const startRgba = _getColorObject(start, undefined)
    const endRgba = _getColorObject(end, undefined)
    const rgbArr = []
    for (let i = 0; i < fieldLenght; i += 1) {
      const r = startRgba.r + i * Math.floor((endRgba.r - startRgba.r) / fieldLenght)
      const g = startRgba.g + i * Math.floor((endRgba.g - startRgba.g) / fieldLenght)
      const b = startRgba.b + i * Math.floor((endRgba.b - startRgba.b) / fieldLenght)
      const rgb = `rgb(${r},${g},${b})`
      rgbArr.push(rgb)
    }
    return rgbArr
  }

  /**
   * 获取颜色的r g b a,支持#16进制模式和rgb字符串模式
   * @param color 颜色
   * @param opacity 透明度
   * @returns
   */
  function _getColorObject(color, opacity) {
    let tempColor = color
    if (color.indexOf('rgb') === -1) {
      tempColor = _hexToRgba(color, opacity)
    }
    const strs = tempColor.split(',')
    const r = Number(strs[0].split('(')[1])
    const g = Number(strs[1])
    let b = 0
    let a = opacity !== undefined ? opacity : 1
    if (strs.length > 3) {
      b = Number(strs[2])
      a = Number(strs[3].split(')')[0])
    } else if (strs.length == 3) {
      b = Number(strs[2].split(')')[0])
    }
    return {
      r,
      g,
      b,
      a
    }
  }

  /**
   * 16进制颜色转rgba
   * @param color 颜色
   * @param opacity 透明度
   * @returns
   */
  function _hexToRgba(color, opacity) {
    if (opacity === undefined) {
      opacity = 1
    }
    let sColor = color.toLowerCase()
    // 十六进制颜色值的正则表达式
    const reg = /^#([0-9a-fA-f]{3}|[0-9a-fA-f]{6})$/
    // 如果是16进制颜色
    if (sColor && reg.test(sColor)) {
      if (sColor.length === 4) {
        let sColorNew = '#'
        for (let i = 1; i < 4; i += 1) {
          sColorNew += sColor.slice(i, i + 1).concat(sColor.slice(i, i + 1))
        }
        sColor = sColorNew
      }
      // 处理六位的颜色值
      const sColorChange = []
      for (let i = 1; i < 7; i += 2) {
        sColorChange.push(parseInt(`0x${sColor.slice(i, i + 2)}`))
      }
      return `rgba(${sColorChange.join(',')},${opacity})`
    }
    return sColor
  }
  /**
   * 清除上一个图层的统计记录
   */
  function _clearLastRecord() {
    state.groupField = undefined
    state.groupMode = undefined
    state.statisticsType = undefined
    state.statisticsField = []
    state.fieldData = []
    state.statisticsFieldTableData = []
    layerService = null
    // 返回初始统计页面
    handleReturnStatistics()
  }

  /**
   * 初始化统计图表
   * @param echartData 图表数据
   */
  function _statisticsChartInit(echartData) {
    if (statisticsChart) {
      // 销毁图表
      statisticsChart.dispose()
    }
    statisticsChart = echarts.init(document.getElementById('attributeStatisticsChart'))
    const statisticsChartOptions = chartOptions()
    statisticsChartOptions.color = state.statisticsFieldTableData.map(item => item.color)
    statisticsChartOptions.xAxis.data = Object.keys(echartData[0])
    statisticsChartOptions.xAxis.title = state.groupField

    const keys = Object.keys(echartData[0])
    for (let n = 0; n < state.statisticsField.length; n++) {
      const option = {
        type: 'bar',
        barMaxWidth: 30,
        data: keys.map(key => {
          return echartData[n][key]
        }),
        name: state.statisticsField[n]
      }
      statisticsChartOptions.series[n] = option
      statisticsChartOptions.legend.data = state.statisticsField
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
    statisticsFieldTableColumn,
    groupModeData,
    statisticsTypeData,
    showLayerSelect,
    attributeStatisticsLayerTitlePair,
    showRangeNum,
    canStatistics,
    showStatisticsChart,
    showStatisticsDataView,
    handleLayerSelectChange,
    handlestatisticsFieldChange,
    handleStatisticsClick,
    handleReturnStatistics,
    handleExportMenuClick,
    clear
  }
}
