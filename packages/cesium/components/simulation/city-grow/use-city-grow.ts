import {
  computed,
  createVNode,
  getCurrentInstance,
  onMounted,
  onUnmounted,
  onDeactivated,
  reactive,
  render,
  toRefs,
  watch,
  watchEffect
} from 'vue'
import type { SetupContext } from 'vue'
import type { CityGrowProps, CityGrowEmits } from './types'
import { useScene, useElement } from '@mapgis/webclient-vue3-cesium-hooks'
import { ServerBaseUrlRegExp } from '@mapgis/webclient-common'
import { createLayerService } from '@mapgis/webclient-vue3-common-utils'
import { message } from '@mapgis/webclient-vue3-ui-utils'
import cityGrowPopup from './city-grow-popup.vue'
import dayjs from 'dayjs'
import { throttle } from 'lodash-es'
import { SupportedServiceProtocolTypes } from '../../../../common/components/service/service-select/types'

export const useCityGrow = (props: CityGrowProps, emit: SetupContext<CityGrowEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { Cesium, zondy, viewer, sceneViewCesium } = useScene()
  const { createViewerElement, destroyViewerElement, getViewerElement } = useElement()
  const { LayerType } = zondy.enum
  const { IGSFeatureLayer } = zondy.layer
  const { Color } = zondy

  const { ClassBreakRenderer } = zondy.renderer
  const { PolygonSymbol3D, ColorMaterial, ExtrudeSymbol3DLayer } = zondy.symbol

  const state = reactive({
    // 城市生长颜色区间
    buildingColors: props.buildingColors,
    // 开始时间字段
    startTimeField: undefined,
    // 结束时间字段
    endTimeField: undefined,
    // 生长高度字段
    heightField: undefined,
    // 开始时间、结束时间选择字段列表
    dataSourceFieldOptions: [],
    // 当前数据源时间范围
    currentDataSourceTimeRange: undefined,
    // 当前数据源选择时间选择器值
    currentDataSourceDatePickerValue: undefined,
    // 当前数据源显示颜色区间色表
    colorsRange: [],
    // 是否显示颜色区间色表
    showColorsRange: false,
    // 是否禁用字段选择框
    fieldSelectDisabled: false,
    // slider数据
    currentSlider: 0,
    // 播放的倍速
    speed: 1,
    // 是否处于暂停状态
    isPause: true,
    // 当前选择的日期
    currentDate: dayjs()
  })

  // 数据源校验规则
  const dataSourceRegExpObj = {}

  // layerService缓存对象
  const layerServiceCache = {}

  // 当前使用的layerService对象
  let currentLayerService

  // 城市生长要素图层
  let cityGrowFeatureLayer

  // 城市生长节流函数
  let throttleGrow

  // 时间条控件容器
  let timeContolsContainer

  // 时间条控件容器的类名
  const timeControlsContainerClassName = 'mapgis-3d-city-grow__popup'

  // 应用上下文
  const appContext = getCurrentInstance()!.appContext

  // requestAnimationFrame实例
  let raf = null

  // 进度条已经走过的比例
  let currentPercent = 0

  // 动画开始时间
  let startTime = 0

  /**
   * 服务类型列表
   */
  const serviceTypes = computed(() => {
    const featureServiceType = SupportedServiceProtocolTypes.find(item => item.type === LayerType.IGSFeature)

    return featureServiceType ? [featureServiceType] : []
  })

  // 开始模拟按钮是否禁用
  const isSimulateDisabled = computed(() => {
    return !state.currentDataSourceDatePickerValue
  })

  /**
   * 监听城市生长颜色区间属性变化
   */
  watch(
    () => props.buildingColors,
    () => {
      state.buildingColors = props.buildingColors
    }
  )

  watchEffect(async () => {
    // 当开始时间和结束时间字段选择后获取时间范围
    if (state.startTimeField && state.endTimeField) {
      // 获取时间区间
      await _getDataSourceTimeRange()
      // 获取颜色区间
      _getDataSourceColorRange()
    } else {
      _resetColortRangeSettings()
    }
  })

  // 监听状态变化后渲染时间条控件
  watch(
    () => [state.currentDate, state.currentSlider, state.isPause, state.speed],
    () => {
      _renderTimeControlsContainer()
    }
  )

  /**
   * 监听当前进度条的值变化
   */
  watch(
    () => state.currentSlider,
    val => {
      // 获取data-picker的时间值
      _getCurrentDate(val)
      if (!state.isPause) {
        // 设置layer.timeExtent属性
        throttleGrow([_getFormatTimestamp(state.currentDataSourceTimeRange[0]), state.currentSlider])
      }
    }
  )

  onMounted(() => {
    init()

    window.addEventListener('resize', _setTimeControlsContainerStyle)
  })

  onUnmounted(() => {
    clearState()

    // 销毁时间条控件
    _destroyTimeControls()

    window.removeEventListener('resize', _setTimeControlsContainerStyle)
  })

  onDeactivated(() => {
    clearState()
  })

  /**
   * 初始化
   */
  function init() {
    // 创建校验规则
    _createDataSourceValidator()
    // 创建城市生长节流函数
    throttleGrow = throttle(timeRange => _setLayerTimeExtent(timeRange), 500)

    if (props.dataSource) {
      handleDataSourceChange({ ...props.dataSource, isServiceUrlValid: true })
    }
  }

  /**
   * 开始模拟
   */
  function simulate() {
    _start()
  }

  /**
   * 清除
   */
  function clearState() {
    _clear()
  }

  /**
   * 数据源变化事件
   */
  async function handleDataSourceChange(serviceInfo) {
    // 重置设置项
    _resetSettings()
    if (serviceInfo.isServiceUrlValid) {
      await _getDataSourceFields({ ...serviceInfo, url: serviceInfo.serviceUrl })
    }
  }

  /**
   * 城市生长日期选择改变
   */
  function onDatePickerChange(date) {
    state.currentDate = date
    state.currentSlider = date.valueOf()
    // 设置layer.timeExtent属性
    throttleGrow([_getFormatTimestamp(state.currentDataSourceTimeRange[0]), state.currentSlider])
  }

  /**
   * 进度条改变
   */
  function onSliderChange(value: number) {
    state.currentSlider = value
    // 进度条已经经过的比例
    const minSlider = _getFormatTimestamp(state.currentDataSourceTimeRange[0])
    const maxSlider = _getFormatTimestamp(state.currentDataSourceTimeRange[1])
    currentPercent = (value - minSlider) / (maxSlider - minSlider)
    // 重置开始时间
    startTime = 0
    // 设置layer.timeExtent属性
    throttleGrow([_getFormatTimestamp(state.currentDataSourceTimeRange[0]), state.currentSlider])
  }

  /**
   * 点击播放或者暂停城市生长
   */
  function handlePlayPauseClick() {
    state.isPause = !state.isPause

    if (!state.isPause) {
      if (state.currentSlider >= _getFormatTimestamp(state.currentDataSourceTimeRange[1])) {
        state.currentSlider = _getFormatTimestamp(state.currentDataSourceTimeRange[0])
      }

      _startAnimation()
    } else {
      _stopAnimation()
    }
  }

  /**
   * 播放速度改变
   * @param value 播放速度
   */
  function handleSpeedChange(value: number) {
    state.speed = value

    if (!state.isPause) {
      _startAnimation()
    }
  }

  /**
   * 设置城市生长时间范围
   * @param timeRange 时间范围
   */
  function _setLayerTimeExtent(timeRange) {
    if (currentLayerService) {
      currentLayerService.layer.timeExtent = { start: timeRange[0], end: timeRange[1] }
    }
  }

  /**
   * 开始执行动画
   */
  function _startAnimation() {
    // 总的生长时间
    const totalTime = (props.playTime * 1000) / state.speed
    const minSlider = _getFormatTimestamp(state.currentDataSourceTimeRange[0])
    const maxSlider = _getFormatTimestamp(state.currentDataSourceTimeRange[1])
    // 进度条已经经过的比例
    currentPercent = (state.currentSlider - minSlider) / (maxSlider - minSlider)
    // 重置开始时间
    startTime = 0

    const sliderAnimation = (currentTime: number) => {
      startTime = startTime ? startTime : currentTime
      // 执行动画开始经过的时间
      const elapsed = currentTime - startTime

      // 根据总经过的时间计算当前进度
      const progress = Math.min(elapsed / totalTime + currentPercent, 1)

      // 线性插值计算当前值
      state.currentSlider = minSlider + (maxSlider - minSlider) * progress

      // 如果未完成，继续动画
      if (progress < 1) {
        raf = requestAnimationFrame(sliderAnimation)
      } else {
        // 动画完成
        state.isPause = true
      }
    }

    // 取消之前可能存在的动画
    _stopAnimation()

    // 开始动画
    raf = requestAnimationFrame(sliderAnimation)
  }

  function _startGrow() {
    const layer = currentLayerService.layer
    layer.renderMode = 'grid'
    layer.timeInfo = {
      fullTimeExtent: {
        start: new Date(_getFormatTimestamp(state.currentDataSourceTimeRange[0])),
        end: new Date(_getFormatTimestamp(state.currentDataSourceTimeRange[1]))
      },
      startField: state.startTimeField,
      endField: state.endTimeField,
      interval: {
        unit: 'milliseconds',
        value: 1
      }
    }
    layer.extensionOptions = {
      // 覆盖默认的渲染器，单个要素设置样式
      renderer: _getDataSourceRenderer(),
      // 自定义网格请求的方法
      queryFeaturesByGrid: grid => {
        return layer
          .queryFeatures({
            sublayerId: '0',
            spatialRel: 'Intersects',
            geometry: grid.extent,
            resultRecordCount: 400
          })
          .then(res => {
            res.features.forEach(feature => {
              // 格式化时间戳
              feature.attributes['startTime'] = _getFormatTimestamp(parseInt(feature.attributes['startTime']))
              feature.attributes['endTime'] = _getFormatTimestamp(parseInt(feature.attributes['endTime']))
            })
            return Promise.resolve(res.features)
          })
      }
    }

    // 清除加载的要素图层
    if (cityGrowFeatureLayer) {
      // 移除要素图层
      sceneViewCesium.overlays.remove(cityGrowFeatureLayer)
      cityGrowFeatureLayer = null
    }

    // 添加要素图层
    sceneViewCesium.overlays.add(layer)

    // 飞到图层范围
    const { xmin, ymin, xmax, ymax } = layer.extent
    const rectangle = new Cesium.Rectangle.fromDegrees(xmin, ymin, xmax, ymax)
    viewer.camera.flyTo({
      destination: rectangle,
      complete: () => {
        // flyTo完成后开启动画
        _startAnimation()
      }
    })

    cityGrowFeatureLayer = layer
  }

  function _start() {
    // 禁用字段选择
    state.fieldSelectDisabled = true
    // 初始化时间条控件
    _initTimeControls()
    // 开始模拟城市生长
    _startGrow()
  }

  /**
   * 清除城市生长视图效果
   */
  function _clear() {
    // 关闭动画
    _stopAnimation()
    // 隐藏时间条控件
    _updateTimeControlsVisible(false)
    // 清除加载的要素图层
    if (cityGrowFeatureLayer) {
      // 移除要素图层
      sceneViewCesium.overlays.remove(cityGrowFeatureLayer)
      cityGrowFeatureLayer = null
    }
    // 取消禁用字段选择
    state.fieldSelectDisabled = false
  }

  /**
   * 初始化时间条控件
   */
  function _initTimeControls() {
    if (!timeContolsContainer) {
      timeContolsContainer = createViewerElement(viewer, 'div', timeControlsContainerClassName, 'display:none')
      // 设置容器样式
      _setTimeControlsContainerStyle()
    }
    // 渲染容器
    _renderTimeControlsContainer()
    // 显示时间条控件
    _updateTimeControlsVisible(true)

    // 重置当前时间为slider最小值
    state.currentSlider = _getFormatTimestamp(state.currentDataSourceTimeRange[0])
    // 开始动画
    state.isPause = false
  }

  /**
   * 设置容器样式
   */
  async function _setTimeControlsContainerStyle() {
    setTimeout(() => {
      if (timeContolsContainer) {
        const elementWidth = viewer.canvas.width * 0.6
        timeContolsContainer.style.width = `${elementWidth}px`
        timeContolsContainer.style.left = `${(viewer.canvas.width - elementWidth) / 2}px`
      }
    })
  }

  /**
   * 渲染容器
   */
  function _renderTimeControlsContainer() {
    const popupVNode = createVNode(cityGrowPopup, {
      currentDate: state.currentDate,
      minSlider: _getFormatTimestamp(state.currentDataSourceTimeRange[0]),
      maxSlider: _getFormatTimestamp(state.currentDataSourceTimeRange[1]),
      currentSlider: state.currentSlider,
      isPause: state.isPause,
      speed: state.speed,
      timeFormat: props.timeFormat,
      onDatePickerChange,
      onSliderChange,
      onPlayPauseClick: handlePlayPauseClick,
      onSpeedChange: handleSpeedChange
    })

    popupVNode.appContext = appContext

    render(popupVNode, timeContolsContainer)
  }
  /**
   * 停止动画
   */
  function _stopAnimation() {
    if (raf) {
      cancelAnimationFrame(raf)
    }
  }

  /**
   * 显示或者隐藏时间条控件
   */
  function _updateTimeControlsVisible(visible) {
    const timeContolsContainer = getViewerElement(viewer, timeControlsContainerClassName)

    // 设置可见性
    timeContolsContainer.style.display = visible ? 'block' : 'none'
  }

  /**
   * 销毁时间条控件
   */
  function _destroyTimeControls() {
    destroyViewerElement(viewer, timeControlsContainerClassName)

    timeContolsContainer = null
  }
  /**
   * 获取data-picker的时间值
   */
  function _getCurrentDate(sliderValue: number) {
    state.currentDate = dayjs(sliderValue)
  }

  /**
   * 创建数据源校验规则
   */
  function _createDataSourceValidator() {
    dataSourceRegExpObj[LayerType.IGSFeature] = { V1: 'FeatureServerV1', V2: 'FeatureServerV2' }
  }

  /**
   * 重置分段专题值
   */
  function _resetColortRangeSettings() {
    // 清除时间范围
    state.currentDataSourceTimeRange = []
    // 清除日期框时间
    state.currentDataSourceDatePickerValue = undefined
    // 清除颜色表
    state.colorsRange = []
    // 隐藏颜色表
    state.showColorsRange = false
  }

  /**
   * 重置设置项
   */
  function _resetSettings() {
    // 重置开始时间、结束时间、生长高度字段
    state.startTimeField = undefined
    state.endTimeField = undefined
    state.heightField = undefined
    //清除字段项
    state.dataSourceFieldOptions = []
    // 重置分段专题值
    _resetColortRangeSettings()
  }

  /**
   * 校验数据源是否合法
   * @param url 数据源url
   * @returns 数据源是否合法,数据源服务类型
   */
  function _checkDataSource(url) {
    let pass
    let type

    // 先判断url是否合法，在判断url是否是合法的igs服务
    try {
      new URL(url)
      pass = true
    } catch (error) {
      pass = false
    }

    if (pass) {
      const regExpArr = Object.keys(dataSourceRegExpObj)

      for (const regExp of regExpArr) {
        const serviceV1RegExp = dataSourceRegExpObj[regExp]['V1']
        const serviceV2RegExp = dataSourceRegExpObj[regExp]['V2']
        pass = ServerBaseUrlRegExp.testByRegExpNames(url, [serviceV1RegExp])
        if (pass) {
          type = regExp
          break
        }
        pass = ServerBaseUrlRegExp.testByRegExpNames(url, [serviceV2RegExp])
        if (pass) {
          type = regExp
          break
        }
      }
    }

    return { pass, type }
  }

  async function _getDataSourceFields(option) {
    // 重置数据源选择字段
    state.dataSourceFieldOptions = []

    // 校验数据源
    const { pass, type } = _checkDataSource(option.url)

    // url合法后进行要素查询
    if (pass) {
      try {
        let layer
        // 构建对应的图层对象
        if (LayerType.IGSFeature === type) {
          layer = new IGSFeatureLayer(option)
          await layer.load()
        }
        // 创建layerService对象
        let layerService
        if (layerServiceCache[layer.url]) {
          layerService = layerServiceCache[layer.url]
        } else {
          layerService = createLayerService(layer)
        }

        const fields = await layerService.getFields()
        state.dataSourceFieldOptions = fields.map(item => {
          return {
            label: item.name,
            value: item.name
          }
        })

        // 将创建的layerService对象进行缓存
        if (!layerServiceCache[layer.url]) {
          layerServiceCache[layer.url] = layerService
        }
        currentLayerService = layerService
      } catch (error) {
        message.error('数据源错误或不符合规范')
      }
    }
  }

  /**
   * 获取数据源时间范围
   */
  async function _getDataSourceTimeRange() {
    state.currentDataSourceTimeRange = []
    if (currentLayerService) {
      // 获取时间范围
      const startTime = await currentLayerService.getMinMaxValue(state.startTimeField)
      const endTime = await currentLayerService.getMinMaxValue(state.endTimeField)

      // 获取数据源时间范围
      // 校验时间格式是否正确
      const minTime = _getFormatDate(startTime.min, '')

      const maxTime = _getFormatDate(endTime.max, '')

      // 校验时间格式是否合法
      let info
      if (!minTime && !maxTime) {
        info = '开始时间字段和结束时间字段不合法，请重新选择'
      } else if (!minTime) {
        info = '开始时间字段不合法，请重新选择'
      } else if (!maxTime) {
        info = '结束时间字段不合法，请重新选择'
      } else if (minTime > maxTime) {
        info = '开始时间不能大于结束时间，请重新选择'
      }
      if (info) {
        state.showColorsRange = false
        message.error(info)
        return
      }

      state.currentDataSourceTimeRange = [startTime.min, endTime.max]
      // 获取日期显示框值
      state.currentDataSourceDatePickerValue = [_getFormatDate(startTime.min, ''), _getFormatDate(endTime.max, '')]
    }
  }

  /**
   * 获取颜色区间
   */
  function _getDataSourceColorRange() {
    // 未获取到时间范围时不进行颜色区间处理
    if (!state.currentDataSourceTimeRange.length) return
    // 根据颜色区间进行分段
    const space = Math.floor(
      (state.currentDataSourceTimeRange[1] - state.currentDataSourceTimeRange[0]) / state.buildingColors.length
    )

    const colorsRange = []
    let startTime = state.currentDataSourceTimeRange[0]
    state.buildingColors.forEach((color, index) => {
      let maxStartTime
      // space的值向下取整，最后一个时间区间的最大值会出现小于state.currentDataSourceTimeRange[1]的情况
      if (index === state.buildingColors.length - 1) {
        maxStartTime = state.currentDataSourceTimeRange[1]
      } else {
        maxStartTime = startTime + space
      }

      colorsRange.push({
        min: Number(_getFormatDate(startTime, 'YYYY')),
        max: Number(_getFormatDate(maxStartTime, 'YYYY')),
        config: color
      })
      startTime = maxStartTime
    })

    state.colorsRange = colorsRange
    state.showColorsRange = true
  }

  /**
   * 获取对应时间格式的数据
   * @param timestamp 时间戳
   * @param format 时间格式
   * @returns 对应时间格式的时间
   */
  function _getFormatDate(timestamp, format) {
    // 如果是长度是10位表示秒级时间戳，如果是13位表示毫秒级时间戳
    // 如果是长度是9位也有可能表示秒级时间戳，需要验证转换后的时间是否合法
    let transformDate
    if ([10, 9].includes(String(timestamp).length)) {
      // 将秒级时间戳转为毫秒级时间戳
      transformDate = dayjs(timestamp * 1000)
    } else if (String(timestamp).length == 13) {
      transformDate = dayjs(timestamp)
    } else {
      // 默认处理秒级和毫秒级的时间戳
      return undefined
    }
    // 校验转换后的时间是否合法
    if (transformDate.isValid()) {
      return format ? transformDate.format(format) : transformDate
    }

    return undefined
  }

  /**
   * 将时间戳转为毫秒级时间戳
   * @param timestamp 时间戳
   * @returns 毫秒级时间戳
   */
  function _getFormatTimestamp(timestamp) {
    let transformTimestamp = timestamp
    // 秒级时间戳转为毫秒级时间戳
    if ([10, 9].includes(String(timestamp).length)) {
      transformTimestamp = timestamp * 1000
    }

    return transformTimestamp
  }

  /**
   * 获取数据源Renderer对象
   * @returns 专题图Renderer对象
   */
  function _getDataSourceRenderer() {
    const classBreakInfos = []

    // 根据颜色区间进行分段,遍历colorsRange生成专题图的Renderer对象
    state.colorsRange.forEach((item, index) => {
      // 由于colorsRange中的时候只精确到'年', 构造Renderer对象时首位跟末位需要使用currentDataSourceTimeRange中的值
      let startTime
      let endTime
      if (index === 0) {
        startTime = _getFormatTimestamp(state.currentDataSourceTimeRange[0])
      } else {
        startTime = dayjs(String(item.min)).valueOf()
      }
      if (index === state.colorsRange.length - 1) {
        endTime = _getFormatTimestamp(state.currentDataSourceTimeRange[1])
      } else {
        endTime = dayjs(String(item.max)).valueOf()
      }
      classBreakInfos.push({
        //分段最小值
        minValue: startTime,
        //分段最大值
        maxValue: endTime,
        //匹配到该值后的样式，更多样式详见：《SimpleMarkerSymbol》
        symbol: new PolygonSymbol3D({
          symbolLayers: [
            // 创建一个三维拉伸区符号突出
            new ExtrudeSymbol3DLayer({
              // 覆盖物颜色
              material: new ColorMaterial({
                color: Color.fromColor(item.config)
              })
            })
          ]
        })
      })
    })

    const renderer = new ClassBreakRenderer({
      //字段名
      field: state.startTimeField,
      classBreakInfos,
      // 设置视觉变量
      visualVariables: [
        {
          // 视觉变量类型
          type: 'size',
          // 视觉变量字段表达式
          field: state.heightField,
          // 颜色分段数组
          // 高度小于等于0时按0展示，高度大于等于500时按500展示
          stops: [
            {
              size: 0,
              value: 0
            },
            {
              size: 500,
              value: 500
            }
          ]
        }
      ]
    })

    return renderer
  }

  return { ...toRefs(state), serviceTypes, isSimulateDisabled, simulate, clearState, handleDataSourceChange }
}
