import { reactive, toRefs, computed, watch, onDeactivated, onUnmounted, shallowReactive } from 'vue'
import type { SetupContext } from 'vue'
import { RainFallLevelEnum } from './types'
import type { PondingSimulationProps, PondingSimulationEmits } from './types'
import { useScene, useSceneState } from '@mapgis/webclient-vue3-cesium-hooks'
import { useSketchEditor, useView } from '@mapgis/webclient-vue3-common-hooks'
import { getCartesian3FromDegrees } from '@mapgis/webclient-vue3-cesium-utils'
import { message } from '@mapgis/webclient-vue3-ui-utils'
import { area, polygon } from '@turf/turf'
import { cloneDeep } from 'lodash-es'

export const usePondingSimulation = (
  props: PondingSimulationProps,
  emit: SetupContext<PondingSimulationEmits>['emit'],
  pondingTimeInputRef
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { sceneViewCesium, Cesium, viewer, zondy } = useScene()
  const viewState = shallowReactive({
    view: sceneViewCesium,
    engine: 'cesium'
  })
  const { getViewContainer } = useView()
  const { backupDepthTest, updateDepthTest, restoreDepthTest } = useSceneState()
  const { addPolygon, asyncDrawWrapper, removeAllDraw, stopDraw, getGraphicsLayer } = useSketchEditor(viewState)

  // 状态数据
  const state = reactive({
    // 日降雨量
    rainFallDaily: props.rainFallDaily,
    // 积水颜色
    floodColor: props.floodColor,
    // 排水速度
    drainageSpeed: props.drainageSpeed,
    // 是否显示绘制区域
    polygonVisible: props.polygonVisible,
    // 降雨时间
    pondingTime: props.pondingTime,
    // 降雨时间选择列表
    pondingTimeList: [12, 24, 36, 72],
    // 自定义的降雨时间
    newPondingTime: undefined,
    // 降雨等级
    rainFallLevel: RainFallLevelEnum.Small,
    // 降雨体积
    rainFallVol: null,
    // 绘制区域坐标
    drawPolygonPositions: null,
    // 积水仿真最大最小高程
    minHeight: 0,
    maxHeight: 1000,
    // 进度信息
    progressVisible: false,
    currentHeight: 0,
    // 进度条播放总时间(秒)
    totalTime: 24,
    playSpeed: 1,
    timeMarks: {},
    isPaused: false,
    // 浮层信息
    maskShow: false,
    maskText: '正在分析中, 请稍等...'
  })

  // 当前填挖方分析对象
  let currentCutFillAnalysis = null
  // 当前绘制的积水仿真区域经纬度坐标数组
  let currentLnglats = null
  // 当前模拟仿真视图范围
  let currentSimulateMapBound = null
  // 当前的积水仿真对象
  let currentInundataionAnalysis = null
  // 当前水面反射对象
  let currentWaterReflection = null
  // 仿真进度定时器
  let timer = null
  // 雨水实例
  let rainStage = null
  // 雨水选项
  const rainOptions: Record<RainFallLevelEnum, any> = {
    //小雨
    [RainFallLevelEnum.Small]: {
      alpha: 0.3,
      speed: 15,
      rainLength: 0,
      factor: 0.1
    },
    //中雨
    [RainFallLevelEnum.Middle]: {
      alpha: 0.5,
      speed: 15,
      rainLength: 0.2,
      factor: 0.1
    },
    //大雨
    [RainFallLevelEnum.Heavy]: {
      alpha: 0.6,
      speed: 18,
      rainLength: 1,
      factor: 0.1
    },
    //暴雨
    [RainFallLevelEnum.Rainstorm]: {
      alpha: 1,
      speed: 20,
      rainLength: 2,
      factor: 0.1
    }
  }

  if (props.pondingTime !== undefined) {
    state.pondingTimeList = Array.from(new Set([...state.pondingTimeList, props.pondingTime])).sort((a, b) => a - b)
  }

  const maskParentDivElement = computed(() => {
    return getViewContainer()
  })

  const refreshEnabled = computed(() => {
    return state.drawPolygonPositions != null
  })

  /**
   * 日降雨量变化时，设置雨量等级
   */
  watch(
    () => state.rainFallDaily,
    val => _setRainFallLevel(val),
    {
      immediate: true
    }
  )

  /**
   * 是否显示绘制区域变化
   */
  watch(
    () => state.polygonVisible,
    val => _changePolygonVisible(val)
  )

  onUnmounted(() => {
    clearState()
  })

  onDeactivated(() => {
    clearState()
  })

  function addPondingTime(e) {
    // 阻止默认事件
    e.preventDefault()

    if (state.newPondingTime) {
      // 按从小到大的顺序排列
      state.pondingTimeList = Array.from(new Set([...state.pondingTimeList, state.newPondingTime])).sort(
        (a, b) => a - b
      )
      state.pondingTime = state.newPondingTime
      state.newPondingTime = undefined

      setTimeout(() => {
        pondingTimeInputRef.value?.focus()
      }, 0)
    }
  }

  async function simulate() {
    if (viewer.terrainProvider instanceof Cesium.EllipsoidTerrainProvider) {
      message.warning('使用积水仿真功能时，请添加一个STK地形图层或者MapGIS地形图层！')
      return
    }

    // 由积水仿真对象是一次性的，所以当再一次启动分析的时候，需要先清除之前的
    clearState()
    // 备份和更新场景状态
    _backupAndUpdateSceneState()

    const geometry = await asyncDrawWrapper(addPolygon)
    const coordinates = geometry.coordinates[0] as [number, number, number][]
    // 记录当前绘制的范围，用于计算降雨体积和重新模拟时计算降雨体积
    currentLnglats = coordinates.map(([lng, lat]) => [lng, lat])

    // 将经纬度坐标转为笛卡尔，形成多边形范围
    state.drawPolygonPositions = getCartesian3FromDegrees(Cesium, coordinates)
    // 是否显示绘制区域
    _changePolygonVisible(state.polygonVisible)

    // 开始模拟
    _startSimulate()

    // 记录当前进行积水仿真时的视图范围信息
    const { roll, pitch, heading, position } = viewer.camera
    // position必须转为普通对象，flyTo的时候再构建Cesium.Cartesian3对象，不然flyTo会失效
    currentSimulateMapBound = { roll, pitch, heading, position: cloneDeep(position) }
  }

  /**
   * 开始模拟
   */
  function _startSimulate() {
    state.maskShow = true

    // 计算积水仿真的高度并进行仿真模拟
    _computeRainfallVol(currentLnglats)
    _computeAnalysisHeight()
  }

  function refresh() {
    // 清除之前的分析结果
    _clearAnalysis(true)

    // 回到模拟仿真的区域
    handleSimulateLocationClick()

    // 判断是否有地形
    if (viewer.terrainProvider instanceof Cesium.EllipsoidTerrainProvider) {
      message.warning('使用积水仿真功能时，请添加一个STK地形图层或者MapGIS地形图层！')
      return
    }

    // 重新模拟
    _startSimulate()
  }

  function clearState() {
    // 还原场景状态
    _restoreSceneState()
    _clearAnalysis()
    // 停止绘制
    stopDraw()
    // 移除绘制区域
    removeAllDraw()
    // 隐藏进度信息
    state.progressVisible = false
    // 清除当前绘制的积水仿真区域经纬度坐标数组
    currentLnglats = null
    // 清除记录的视图范围
    currentSimulateMapBound = null
  }

  /**
   * @description 设置日降雨量
   */
  function setRainFallDaily(rainFallLevel: RainFallLevelEnum) {
    switch (rainFallLevel) {
      case RainFallLevelEnum.Small:
        state.rainFallDaily = 10
        break
      case RainFallLevelEnum.Middle:
        state.rainFallDaily = 25
        break
      case RainFallLevelEnum.Heavy:
        state.rainFallDaily = 50
        break
      case RainFallLevelEnum.Rainstorm:
        state.rainFallDaily = 99
        break
    }
  }

  /**
   * 积水仿真播放/暂停
   */
  function continueStartOrPause() {
    state.isPaused = !state.isPaused
    if (currentInundataionAnalysis) {
      if (!state.isPaused) {
        _addRain()
        currentInundataionAnalysis.start()
        // 监听进度
        _monitorProgress()
      } else {
        _removeRain()
        currentInundataionAnalysis.pause()
      }
    }
  }

  /**
   * 回到模拟仿真位置
   */
  function handleSimulateLocationClick() {
    if (currentSimulateMapBound) {
      const { roll, pitch, heading, position } = currentSimulateMapBound
      viewer.camera.flyTo({
        destination: new Cesium.Cartesian3(position.x, position.y, position.z),
        orientation: {
          heading,
          pitch,
          roll
        }
      })
    }
  }

  /**
   * 切换绘制区域显示隐藏
   */
  function _changePolygonVisible(isShow: Boolean) {
    const graphics = getGraphicsLayer().graphics
    graphics.items?.forEach(item => {
      item.visible = isShow
    })
  }

  function _clearAnalysis(retainPositions = false) {
    // 清除分析对象
    _destroyAnalysis()
    if (!retainPositions) {
      // 重置绘制区域
      state.drawPolygonPositions = null
    }

    _removeRain()
    _handleClearInterval()

    // 重置暂停标志为false
    state.isPaused = false
    state.currentHeight = state.minHeight
  }

  /**
   * 销毁分析对象
   */
  function _destroyAnalysis() {
    if (currentInundataionAnalysis) {
      currentInundataionAnalysis.destroy()
      currentInundataionAnalysis.destroyWaterCloseBorder()
    }

    if (currentWaterReflection) {
      currentWaterReflection.destroy()
    }

    // 重新初始化当前分析对象
    currentInundataionAnalysis = null
    currentWaterReflection = null

    currentCutFillAnalysis = null
  }

  /**
   * 备份和更新场景状态
   */
  function _backupAndUpdateSceneState() {
    // 备份并设置深度检测状态
    backupDepthTest()

    // 启用深度检测
    updateDepthTest(true)
  }

  /**
   * 还原场景状态
   */
  function _restoreSceneState() {
    // 还原深度检测状态
    restoreDepthTest()
  }

  /**
   * 计算绘制区域积水高度
   */
  async function _computeAnalysisHeight() {
    let minH, maxH

    if (state.rainFallVol <= 0) {
      state.maskShow = false
      message.warning('排水体积大于降雨体积，无积水效果！')
      return
    }

    if (!viewer.terrainProvider.range3D) {
      maxH = 8848.86
      minH = 0
    } else {
      maxH = viewer.terrainProvider.range3D.zMax
      minH = viewer.terrainProvider.range3D.zMin
    }

    const midH = (minH + maxH) / 2

    try {
      // 根据地形获高度范围获取实际进行填挖方的高度范围
      const { minHeight, maxHeight } = await _getCutFillData(midH)

      const initialMidHeight = (minHeight + maxHeight) / 2
      // 积水仿真最低高度
      state.minHeight = Number(minHeight.toFixed(3))

      // 如果用最大高度进行填方的体积还小于降雨体积，表示地形被淹没，直接使用最大高度进行积水仿真
      const { fillVolume } = await _getCutFillData(maxHeight)
      if (fillVolume <= state.rainFallVol) {
        state.maxHeight = Number(maxHeight.toFixed(3))
        state.maskShow = false

        // 如果最低点和最高点相同，无需进行模拟
        if (state.minHeight === state.maxHeight) {
          message.warning('当前地形最低点与最高点相同，无积水效果，请检查地形服务是否正常！')
          return
        }

        _handleSimutation()
        return
      }

      // 计算积水上涨高度并进行仿真
      _computePondingHeight(minHeight, initialMidHeight, maxHeight)
    } catch (error) {
      // 处理错误情况
      state.maskShow = false
      console.error('计算绘制区域积水高度失败:', error)
    }
  }

  /**
   * @description 二分法获取积水上涨的高度
   * @param minHeight 最小高度
   * @param midHeight 平均高度
   * @param maxHeight 最大高度
   */
  async function _computePondingHeight(
    minHeight: number,
    midHeight: number,
    maxHeight: number,
    iterationCount = 0,
    maxIterations = 50
  ) {
    // 防止无限递归
    if (iterationCount >= maxIterations) {
      state.maskShow = false
      message.error('计算超时，请重试')
      console.warn('Ponding height computation exceeded maximum iterations')
      return
    }

    try {
      const { fillVolume, cutVolume } = await _getCutFillData(midHeight)

      if (fillVolume === 0 && cutVolume === 0) {
        message.warning('该绘制范围内，未检测到地形数据，在绘制几何时，请确保绘制区域内包含了地形数据！')
        return
      }

      //计算指定高度计算所得的填方体积与降雨体积的误差
      const err = fillVolume - state.rainFallVol

      if (Math.abs(err) < state.rainFallVol * 0.1) {
        state.maskShow = false
        state.maxHeight = Number(midHeight.toFixed(3))

        _handleSimutation()
        return
      }

      if (err > 0) {
        // 填方体积大于降雨体积
        maxHeight = midHeight
      } else {
        // 填方体积小于降雨体积
        minHeight = midHeight
      }
      midHeight = Math.abs(minHeight + maxHeight) / 2

      _computePondingHeight(minHeight, midHeight, maxHeight, iterationCount + 1, maxIterations)
    } catch (error) {
      state.maskShow = false
      console.error('计算积水高度时发生错误:', error)
      message.error(`计算失败: ${error.message || '未知错误'}`)
    }
  }

  /**
   * 执行积水仿真
   */
  function _handleSimutation() {
    if (!currentInundataionAnalysis) {
      currentInundataionAnalysis = _createAnalysis()
    }
    currentInundataionAnalysis.start()
    // 下雨模拟
    _addRain()
    // 展示进度条
    state.progressVisible = true
    // 监听进度
    _monitorProgress()

    // 更新进度信息
    state.timeMarks = {
      [state.minHeight]: {
        style: {
          transform: 'translateX(0%)'
        },
        label: `${state.minHeight}米`
      },
      [state.maxHeight]: {
        style: {
          transform: 'translateX(-100%)'
        },
        label: `${state.maxHeight}米`
      }
    }
  }

  /**
   * 降雨模拟
   */
  function _addRain() {
    if (rainStage) {
      return
    }

    const PostProcessStageLibrary = zondy.cesium.PostProcessStageLibrary

    const option = rainOptions[state.rainFallLevel]
    option.angle = 30
    option.viewer = viewer

    rainStage = PostProcessStageLibrary.createRainStage(option)
    viewer.scene.postProcessStages.add(rainStage)
  }

  /**
   * 移除降雨模拟
   */
  function _removeRain() {
    if (rainStage) {
      viewer.scene.postProcessStages.remove(rainStage)
      rainStage = null
    }
  }

  function _monitorProgress() {
    _handleClearInterval()

    timer = setInterval(() => {
      const currentHeight = currentInundataionAnalysis.currentWaterHeight
      state.currentHeight = Number(currentHeight.toFixed(3))
      if (currentHeight >= state.maxHeight) {
        state.isPaused = true

        _removeRain()
        _handleClearInterval()
      }
    }, 500)
  }

  /**
   * 清除定时器
   */
  function _handleClearInterval() {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
  }

  /**
   * 创建分析对象
   * @returns 分析对象
   */
  function _createAnalysis() {
    const positions = []
    for (const position of state.drawPolygonPositions) {
      positions.push(Cesium.Cartographic.fromCartesian(position))
    }

    // 创建水面倒影对象
    currentWaterReflection = new zondy.cesium.WaterReflection({
      viewer,
      positions,
      waterColor: Cesium.Color.fromCssColorString(state.floodColor),
      // 水面反射的扭曲尺度
      distortionScale: 2.0
    })

    const floodSpeed = ((state.maxHeight - state.minHeight) / state.totalTime) * state.playSpeed

    // 创建分析对象
    const inundationAnalysis = new zondy.cesium.FloodAnalysisReflection({
      viewer,
      water: currentWaterReflection,
      minHeight: state.minHeight,
      maxHeight: state.maxHeight,
      floodSpeed,
      closeBorder: true
    })

    return inundationAnalysis
  }

  /**
   * 获取填挖方后返回的信息
   */
  function _getCutFillData(midH: number): Promise<{ fillVolume; cutVolume; minHeight; maxHeight }> {
    return new Promise((resolve, reject) => {
      try {
        _handleCutFill({
          height: midH,
          callBack: cutFillData => {
            resolve(cutFillData)
          }
        })
      } catch (error) {
        reject(error)
      }
    })
  }

  /**
   * 根据降雨量计算绘制区域的降雨体积
   */
  function _computeRainfallVol(lnglats: number[][]) {
    //计算绘制区域面积
    const turfPoly = polygon([lnglats])
    const drawArea = area(turfPoly) //square meters

    //计算绘制区域降雨量体积(*0.001把毫米转换成米，最后算出来的体积是立方米)
    state.rainFallVol =
      (drawArea * state.rainFallDaily * 0.001 * state.pondingTime) / 24 - state.drainageSpeed * state.pondingTime
  }

  function _handleCutFill(opt) {
    // 执行填挖方分析
    currentCutFillAnalysis = new zondy.cesium.CutFillAnalysis(viewer, opt)
    currentCutFillAnalysis._pointsPolygon = state.drawPolygonPositions
    const minMax = currentCutFillAnalysis.getMinAndMaxCartesian()
    currentCutFillAnalysis.start(minMax)
  }

  /**
   * @description 设置降雨等级
   */
  function _setRainFallLevel(rainFall: number) {
    if (rainFall <= 10) {
      state.rainFallLevel = RainFallLevelEnum.Small
    } else if (rainFall <= 25) {
      state.rainFallLevel = RainFallLevelEnum.Middle
    } else if (rainFall <= 50) {
      state.rainFallLevel = RainFallLevelEnum.Heavy
    } else {
      state.rainFallLevel = RainFallLevelEnum.Rainstorm
    }
  }

  return {
    ...toRefs(state),
    // 计算属性
    maskParentDivElement,
    refreshEnabled,
    // 方法
    addPondingTime,
    refresh,
    continueStartOrPause,
    setRainFallDaily,
    handleSimulateLocationClick,
    simulate,
    clearState
  }
}
