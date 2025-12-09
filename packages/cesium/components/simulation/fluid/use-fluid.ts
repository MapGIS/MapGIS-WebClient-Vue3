import { reactive, toRefs, watch, computed, toRaw, shallowReactive } from 'vue'
import type { SetupContext } from 'vue'
import { useScene } from '@mapgis/webclient-vue3-cesium-hooks'
import { useSketchEditor } from '@mapgis/webclient-vue3-common-hooks'
import { message, emptyImage, uuid } from '@mapgis/webclient-vue3-ui-utils'
import { transformColor } from '@mapgis/webclient-vue3-cesium-utils'
import debounce from 'lodash-es/debounce'
import { fluidTypeEnum } from './types'
import type { FluidProps, FluidEmits, IColorItem } from './types'

export const useFluid = (props: FluidProps, emit: SetupContext<FluidEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { sceneViewCesium, zondy, Cesium, viewer } = useScene()
  const viewState = shallowReactive({
    view: sceneViewCesium,
    engine: 'cesium'
  })
  const { addPoint, addRectangle, asyncDrawWrapper, removeAllDraw, stopDraw, getGraphicsLayer } =
    useSketchEditor(viewState)

  // 状态数据
  const state = reactive({
    // 粒子效果
    flowParticle: props.flowParticle,
    // 白浪效果
    fluidFoam: props.fluidFoam,
    // 流体颜色列表
    fluidColorList: props.fluidColorList,
    // 当前选中的颜色id
    currentSelectedFluidColorId: props.fluidColorList[0]?.id,
    // 当前选中的颜色
    currentFluidColor: null,
    // 流体源列表
    fluidSourceList: [],
    // 流体源类型，默认全域流体源
    fluidType: fluidTypeEnum.VolumeFluid,
    // 点流体源半径
    radius: 100,
    // 点流体源流量
    pointFlow: 5000000,
    // 全域流体源流量
    volumeFlow: 600000,
    // 是否显示仿真范围
    showExtent: true,
    // 是否显示流体
    showFluid: true,
    // 流体速度
    speed: 240,
    // 是否暂停
    isPaused: false,
    // 视图容器
    cesiumContainerId: `#${viewer.container.id}`,
    // 流体源列表属性
    allSelect: false,
    // 当前选中的流体源
    currentSelectedFluids: [],
    // 是否开启批量操作
    batchOperation: false
  })

  // 当前流体模拟分析对象
  let currentFluidAnalysis = null
  // 绘制的流体仿真范围
  let fluidExtent = null

  // 备份初始流体颜色列表, 点击重置后使用
  const _fluidColorListBackup = JSON.parse(JSON.stringify(props.fluidColorList))
  // 分页对象
  const pagination = {
    onChange: (page: number) => {
      pagination.current = page
      _resetAllOperations()
    },
    showTotal: total => `共${total}条`,
    onShowSizeChange: (current, pageSize) => {
      pagination.current = current
      pagination.pageSize = pageSize
      _resetAllOperations()
    },
    buildOptionText: currentPageSize => {
      return `${currentPageSize.value}`
    },
    showSizeChanger: true,
    size: 'small',
    current: 1,
    pageSize: 10,
    hideOnSinglePage: false,
    showLessItems: true
  }

  // 粒子更新防抖处理
  const debouncedFlowParticleUpdate = debounce(_flowParticleUpdate, 500)
  // 白浪效果防抖处理
  const debouncedFluidFoamUpdate = debounce(_fluidFoamUpdate, 300)

  /**
   *  流体源列表中的流体源是否选中
   */
  const isFluidSelected = computed(() => {
    return function (fluid) {
      return state.currentSelectedFluids.find(item => item.id === fluid.id) !== undefined
    }
  })

  /**
   *  是否有选中的流体源
   */
  const isSelectedFluidValid = computed(() => {
    return state.currentSelectedFluids.length > 0
  })

  /**
   *  是否有运行中的流体源,有则允许开始暂停
   */
  const startOrpauseEnabled = computed(() => {
    return state.fluidSourceList.length > 0 && currentFluidAnalysis
  })

  /**
   *  添加流体源的提示
   */
  const addFluidSourceTitle = computed(() => {
    return state.fluidType === fluidTypeEnum.VolumeFluid
      ? '添加全域流体源（会在整个仿真范围内生成全域水源）'
      : '添加点流体源（会在鼠标指定位置生成点水源）'
  })

  /**
   *  当前选中颜色id改变时，当前选中颜色改变
   */
  watch(
    () => state.currentSelectedFluidColorId,
    val => _changeSelectFluidColor(val),
    { immediate: true }
  )

  /**
   *  流体色表改变
   */
  watch(
    () => state.currentFluidColor,
    val => _changeFluidColorBySetting(val)
  )

  /**
   *  是否显示仿真范围
   */
  watch(
    () => state.showExtent,
    val => _toggleShowExtent(val)
  )

  /**
   *  是否显示流体
   */
  watch(
    () => state.showFluid,
    val => _toggleShowFluid(val)
  )

  /**
   *  流体速度改变
   */
  watch(
    () => state.speed,
    val => _handleSpeedChange(val)
  )

  /**
   *  流体粒子效果改变
   */
  watch(
    [
      () => state.flowParticle.show,
      () => state.flowParticle.fadeOpacity,
      () => state.flowParticle.lineWidth,
      () => state.flowParticle.number,
      () => state.flowParticle.color
    ],
    debouncedFlowParticleUpdate
  )

  /**
   *  流体白浪效果改变
   */
  watch(
    [
      () => state.fluidFoam.show,
      () => state.fluidFoam.intensity,
      () => state.fluidFoam.size,
      () => state.fluidFoam.density,
      () => state.fluidFoam.color
    ],
    debouncedFluidFoamUpdate
  )

  async function analysis() {
    if (viewer.terrainProvider) {
      // 流体仿真目前仅支持SKT地形和MapGIS地形，不支持自带地形
      if (viewer.terrainProvider instanceof Cesium.EllipsoidTerrainProvider) {
        return message.warning('使用流体仿真功能时，请添加一个SKT地形图层或者MapGIS地形图层！')
      }
    } else {
      return message.warning('请先添加一个地形图层！')
    }

    clearState()
    // 获取绘制完成后的坐标
    fluidExtent = await asyncDrawWrapper(addRectangle)
    // 显示仿真范围
    _toggleShowExtent(state.showExtent)

    const { xmin, xmax, ymin, ymax } = fluidExtent
    const rectangle = Cesium.Rectangle.fromDegrees(xmin, ymin, xmax, ymax)

    if (currentFluidAnalysis === null) {
      currentFluidAnalysis = _createAnalysis(rectangle, _covertColors(state.currentFluidColor))
    }

    // 默认情况下，绘制完仿真区域后，会添加流体源
    addFluid()
  }

  function clearState() {
    // 停止绘制
    stopDraw()
    removeAllDraw()

    if (currentFluidAnalysis) {
      currentFluidAnalysis.destroy()
      currentFluidAnalysis = null
    }

    // 清空流体源列表
    state.fluidSourceList = []
    state.currentSelectedFluids = []
    // 恢复初始状态
    state.isPaused = false
  }

  /**
   * 开始或暂停仿真
   */
  function handleStartOrPause() {
    if (!startOrpauseEnabled.value || !currentFluidAnalysis) {
      return
    }

    if (state.isPaused) {
      currentFluidAnalysis.start()
    } else {
      currentFluidAnalysis.pause()
    }

    state.isPaused = !state.isPaused
  }

  /**
   * 添加流体源
   */
  function addFluid() {
    if (!fluidExtent) {
      return message.warning('请先点击分析按钮绘制仿真范围')
    }

    switch (state.fluidType) {
      case fluidTypeEnum.PointFluid:
        _addPointFluid()
        break
      case fluidTypeEnum.VolumeFluid:
        _addVolumeFluid()
        break
      default:
        break
    }
  }

  /**
   * 点击流体颜色重置图标
   */
  function handleResetColorClick() {
    const findColor = state.fluidColorList.find(item => item.id === state.currentSelectedFluidColorId)
    const backupColor = _fluidColorListBackup.find(item => item.id === state.currentSelectedFluidColorId)
    if (findColor && backupColor) {
      findColor.value = [...backupColor.value]
      state.currentFluidColor = findColor.value
    }
  }

  /**
   * 删除流体源
   */
  function handleFluidSourceDelete(fluidSource) {
    if (currentFluidAnalysis) {
      // 从流体分析中删除原始流体源
      currentFluidAnalysis.fluidSources.remove(toRaw(fluidSource))

      // 从流体源列表中删除
      const findIndex = state.fluidSourceList.findIndex(item => item.id === fluidSource.id)
      state.fluidSourceList.splice(findIndex, 1)
    }
  }

  /**
   * 流体源选择变化
   *
   * @param fluidSource 流体源
   * @param event 事件
   */
  function handleFluidSourceSelectChange(fluidSource, event) {
    const findIndex = state.currentSelectedFluids.findIndex(item => item.id === fluidSource.id)

    if (event.target.checked) {
      // 选择，则添加到选择列表中
      if (findIndex === -1) {
        state.currentSelectedFluids.push(fluidSource)
      }
    } else {
      // 不选择，则从选择列表中移除
      if (findIndex !== -1) {
        state.currentSelectedFluids.splice(findIndex, 1)
      }
    }
  }

  /**
   * 全选
   * @param event 事件
   */
  function handleAllSelectChange(event) {
    // 防止出现删除最后一页后，页码不自动更新的情况，需要手动计算current的数据是否还有效
    // 如果当前页没有数据，则回退到前一页
    if (
      state.fluidSourceList.length !== 0 &&
      (pagination.current - 1) * pagination.pageSize >= state.fluidSourceList.length
    ) {
      pagination.current -= 1
    }

    if (event.target.checked) {
      // 全部选择
      state.currentSelectedFluids = []
      state.currentSelectedFluids.push(
        ...state.fluidSourceList.slice(
          (pagination.current - 1) * pagination.pageSize,
          pagination.current * pagination.pageSize
        )
      )
    } else {
      // 全部取消选择
      state.currentSelectedFluids = []
    }
  }

  /**
   * 批量删除选择的流体源
   */
  function handleBatchFluidSourceDelete() {
    // 遍历删除
    state.currentSelectedFluids.forEach(fluidSource => {
      handleFluidSourceDelete(fluidSource)
    })
    // 重置
    _resetAllOperations()
  }

  function getFluidSourceName(fluidSource, index: number) {
    switch (fluidSource.type) {
      case fluidTypeEnum.PointFluid:
        return `点流体源${index + 1}`
        break
      case fluidTypeEnum.VolumeFluid:
        return `全域流体源${index + 1}`
        break
      default:
        break
    }
  }

  /**
   * 重置所有操作
   */
  function _resetAllOperations() {
    state.allSelect = false
    state.currentSelectedFluids = []
  }

  /**
   * 切换当前选中的颜色
   */
  function _changeSelectFluidColor(id: string) {
    state.currentFluidColor = state.fluidColorList.find(item => item.id === id)?.value
  }

  /**
   * 改变流体颜色
   */
  function _changeFluidColor(color) {
    if (currentFluidAnalysis) {
      currentFluidAnalysis.color = color
    }
  }

  /**
   * 编辑流体色表后改变流体颜色
   */
  function _changeFluidColorBySetting(currentColor: IColorItem[]) {
    // 编辑颜色后，同步改变默认流体颜色列表的颜色
    const findColor = state.fluidColorList.find(item => item.id === state.currentSelectedFluidColorId)
    if (findColor) {
      findColor.value = [...currentColor]
    }

    // 改变流体颜色
    const color = _covertColors(currentColor)
    _changeFluidColor(color)
  }

  /**
   * 转换颜色，将色表颜色转成流体分析可以使用的颜色
   */
  function _covertColors(color: IColorItem[]) {
    return color.reduce((acc, item) => {
      acc[item.min] = transformColor(Cesium, item.config)
      return acc
    }, {})
  }

  /**
   * 是否显示仿真范围
   */
  function _toggleShowExtent(isShowExtent: boolean) {
    if (!fluidExtent) {
      return
    }

    const graphics = getGraphicsLayer().graphics

    graphics.items?.forEach(item => {
      if (item.id === fluidExtent.id) {
        item.visible = isShowExtent
      }
    })
  }

  /**
   * 是否显示流体
   */
  function _toggleShowFluid(isShowFluid: boolean) {
    if (currentFluidAnalysis) {
      currentFluidAnalysis.show = isShowFluid
    }
  }

  /**
   * 流体速度改变
   */
  function _handleSpeedChange(speed: number) {
    if (currentFluidAnalysis) {
      currentFluidAnalysis.speed = speed
    }
  }

  /**
   * 粒子效果初始化
   */
  function _handleFlowParticleInit() {
    const { show, fadeOpacity, lineWidth, number, color } = state.flowParticle

    if (currentFluidAnalysis) {
      currentFluidAnalysis.flowParticle.show = show
      currentFluidAnalysis.flowParticle.fadeOpacity = fadeOpacity
      currentFluidAnalysis.flowParticle.lineWidth = lineWidth
      currentFluidAnalysis.flowParticle.number = number
      currentFluidAnalysis.flowParticle.color = transformColor(Cesium, color)
    }
  }

  /**
   * 白浪效果初始化
   */
  function _handleFluidFoamInit() {
    const { show, density, size, intensity, color } = state.fluidFoam

    if (currentFluidAnalysis) {
      currentFluidAnalysis.foam.show = show
      currentFluidAnalysis.foam.density = density
      currentFluidAnalysis.foam.size = size
      currentFluidAnalysis.foam.intensity = intensity
      currentFluidAnalysis.foam.color = transformColor(Cesium, color)
    }
  }

  /**
   * 流体粒子效果改变
   */
  function _flowParticleUpdate(
    [show, fadeOpacity, lineWidth, number, color],
    [oldShow, oldFadeOpacity, oldLineWidth, oldNumber, oldColor]
  ) {
    if (currentFluidAnalysis) {
      // 是否显示粒子效果
      if (show !== oldShow) {
        currentFluidAnalysis.flowParticle.show = show
      }
      // 粒子消散速度
      if (fadeOpacity !== oldFadeOpacity) {
        currentFluidAnalysis.flowParticle.fadeOpacity = fadeOpacity
      }
      // 粒子线宽度
      if (lineWidth !== oldLineWidth) {
        currentFluidAnalysis.flowParticle.lineWidth = lineWidth
      }
      // 粒子数量
      if (number !== oldNumber) {
        currentFluidAnalysis.flowParticle.number = number
      }
      // 粒子颜色
      if (color !== oldColor) {
        currentFluidAnalysis.flowParticle.color = transformColor(Cesium, color)
      }
    }
  }

  /**
   * 流体白浪效果改变
   */
  function _fluidFoamUpdate(
    [show, intensity, size, density, color],
    [oldShow, oldIntensity, oldSize, oldDensity, oldColor]
  ) {
    if (currentFluidAnalysis) {
      // 是否显示白浪效果
      if (show !== oldShow) {
        currentFluidAnalysis.foam.show = show
      }
      // 白浪强度
      if (intensity !== oldIntensity) {
        currentFluidAnalysis.foam.intensity = intensity
      }
      // 白浪大小
      if (size !== oldSize) {
        currentFluidAnalysis.foam.size = size
      }
      // 白浪密度
      if (density !== oldDensity) {
        currentFluidAnalysis.foam.density = density
      }
      // 白浪颜色
      if (color !== oldColor) {
        currentFluidAnalysis.foam.color = transformColor(Cesium, color)
      }
    }
  }

  function _createAnalysis(rectangle, color) {
    // 初始化流体模拟的对象
    const fluidAnalysis = new zondy.cesium.Fluid({
      viewer,
      rectangle,
      color,
      sampleMode: 'linear'
    })
    fluidAnalysis.readyPromise.then(() => {
      fluidAnalysis.reflection.show = true
    })

    // 创建分析对象需要初始化状态
    _handleFlowParticleInit()
    _handleFluidFoamInit()

    return fluidAnalysis
  }

  /**
   * 添加点流体源
   */
  async function _addPointFluid() {
    // 草图编辑器绘制点，获取坐标后，删除点元素
    const pointGeometry = await asyncDrawWrapper(addPoint)
    const coordinate = pointGeometry.coordinates

    stopDraw()
    _removeCurrentDraw(pointGeometry.id)

    if (_checkAddPonitFluid(coordinate)) {
      const [lon, lat, height] = coordinate
      const position = Cesium.Cartesian3.fromDegrees(lon, lat, height)

      const pointFluidSource = new zondy.cesium.PointFluidSource({
        position,
        flow: state.pointFlow,
        radius: state.radius
      })

      if (currentFluidAnalysis) {
        currentFluidAnalysis.fluidSources.add(pointFluidSource)

        // 扩展流体源属性，并且在展示的流体源列表数据中同步添加
        pointFluidSource.type = fluidTypeEnum.PointFluid
        pointFluidSource.id = `点流体源${uuid()}`
        state.fluidSourceList.push(pointFluidSource)
      }
    } else {
      message.warning('请在仿真范围内鼠标左键点击一个位置添加点流体源')
    }
  }

  /**
   * 添加全域流体源
   */
  function _addVolumeFluid() {
    if (currentFluidAnalysis) {
      const volumeFluidSource = new zondy.cesium.VolumeFluidSource({
        intensity: state.volumeFlow
      })
      currentFluidAnalysis.fluidSources.add(volumeFluidSource)

      // 扩展流体源属性，并且在展示的流体源列表数据中同步添加
      volumeFluidSource.type = fluidTypeEnum.VolumeFluid
      volumeFluidSource.id = `全域流体源${uuid()}`
      state.fluidSourceList.push(volumeFluidSource)
    }
  }

  /**
   * 删除当前草图编辑器绘制的元素
   */
  function _removeCurrentDraw(graphicId: string) {
    const currentGraphicLayer = getGraphicsLayer()
    const graphics = currentGraphicLayer.graphics
    const graphicObject = graphics.items.find(item => item.id === graphicId)
    currentGraphicLayer.remove(graphicObject)
  }

  /**
   * 校验添加的点流体源是否在仿真范围内
   */
  function _checkAddPonitFluid(coordinate: any[]) {
    const [lon, lat] = coordinate
    const { xmin, xmax, ymin, ymax } = fluidExtent

    return lon >= xmin && lon <= xmax && lat >= ymin && lat <= ymax
  }

  /**
   * 是否批量操作变化
   */
  function handleBatchOperationChange() {
    _resetAllOperations()
  }

  return {
    ...toRefs(state),
    emptyImage,
    pagination,
    // 计算属性
    isFluidSelected,
    isSelectedFluidValid,
    startOrpauseEnabled,
    addFluidSourceTitle,
    // 方法
    analysis,
    clearState,
    addFluid,
    getFluidSourceName,
    handleResetColorClick,
    handleBatchOperationChange,
    handleFluidSourceDelete,
    handleFluidSourceSelectChange,
    handleAllSelectChange,
    handleBatchFluidSourceDelete,
    handleStartOrPause
  }
}
