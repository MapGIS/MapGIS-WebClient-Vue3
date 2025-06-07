import { reactive, toRefs, onMounted, watch } from 'vue'
import type { SetupContext } from 'vue'
import type { ModelSettingProps, ModelSettingEmits } from './types'
import { useScene } from '@mapgis/webclient-vue3-cesium-hooks'
import { getInnerLayerAsync } from '@mapgis/webclient-vue3-common-utils'

export const useModelSetting = (
  props: ModelSettingProps,
  emit: SetupContext<ModelSettingEmits>['emit'],
  layerSelectRef
) => {
  void props
  void emit

  const { sceneView, zondy, viewer, Cesium } = useScene()

  let innerLayer
  let layer
  const graphicsLayer = new zondy.cesium.GraphicsLayer(viewer, {})

  // 状态数据
  const state = reactive({
    selectedLayerId: '',
    layerId: props.layerId,
    sublayerId: props.sublayerId,
    isRegisterLayerAddEvent: false,
    maximumScreenSpaceError: 16,
    maximumMemoryUsage: 512,
    modelShadowLight: 0.2,
    enableModelPopUpFlag: false,
    enableModelSwitchFlag: false,
    enableModelBoundingBoxFlag: false,
    enableModelCoordinateGridFlag: false,
    scaleLength: 15,
    extrudedHeight: 25,
    gridNumX: 15,
    gridNumY: 6,
    gridNumZ: 10,
    modelCoordinateGridStyle: 'coordinate'
  })

  // 监听layerID属性发生变换
  watch(
    () => props.layerId,
    () => {
      state.layerId = props.layerId
      _init()
    }
  )

  // 监听sublayerId属性发生变换
  watch(
    () => props.sublayerId,
    () => {
      state.sublayerId = props.sublayerId
      _init()
    }
  )

  // 监听props.layer属性发生变化
  watch(
    () => props.layer,
    () => {
      layer = props.layer
      _init()
    }
  )

  // 组件加载完毕事件
  onMounted(() => {
    layer = props.layer
    _init()
  })

  /**
   * 根据传入的layerID和parentLayerID来构造组件的必要参数，组件加载完毕或者layerID发生变化都会触发该方法
   */
  const _init = () => {
    getInnerLayerAsync({
      layerId: props.layerId,
      sublayerId: props.sublayerId,
      layer,
      view: sceneView,
      zondy,
      callback: result => {
        innerLayer = result.innerLayer
      }
    })
  }

  /**
   * 模型图层选择改变
   */
  function handleLayerSelectChange() {
    layer = layerSelectRef.value.getSelectLayers()[0]
    _init()
  }

  /**
   * 更新图层对象的extendProps属性
   * @param {String} key 属性名称
   * @param {any} value 属性值
   */
  const _updateExtendProps = (key: string, value: any) => {
    if (layer && layer.extendProps) {
      layer.extendProps[key] = value
    }
  }

  /**
   * 修改模型的最大屏幕空间误差参数
   * @param {Number} maximumScreenSpaceError 最大屏幕空间误差参数
   */
  const changeMmaximumScreenSpaceError = (maximumScreenSpaceError: number) => {
    if (innerLayer) {
      innerLayer.maximumScreenSpaceError = maximumScreenSpaceError
    }
    _updateExtendProps('maximumScreenSpaceError', maximumScreenSpaceError)
  }

  /**
   * 修改模型的最大内存使用量
   * @param {Number} maximumMemoryUsage 最大内存使用量
   */
  const changeMaximumMemoryUsage = (maximumMemoryUsage: number) => {
    if (innerLayer) {
      innerLayer.cacheBytes = maximumMemoryUsage
    }
    _updateExtendProps('cacheBytes', maximumMemoryUsage)
  }

  /**
   * 修改模型的阴影区域亮度
   * @param {Number} modelShadowLight 模型的阴影区域亮度
   */
  const changeModelShadowLight = (modelShadowLight: number) => {
    if (innerLayer) {
      innerLayer.imageBasedLighting.luminanceAtZenith = modelShadowLight
    }
    _updateExtendProps('luminanceAtZenith', modelShadowLight)
  }

  /**
   * 是否启用模型拾取
   */
  const enableModelPopUp = () => {
    _updateExtendProps('enableModelPopUp', state.enableModelPopUpFlag)
    emit('enableModelPopUp', {
      layerId: props.layerId,
      sublayerId: props.sublayerId,
      enableModelPopUp: state.enableModelPopUpFlag
    })
  }

  /**
   * 是否启用模型多模态切换
   */
  const enableModelSwitch = () => {
    _updateExtendProps('enableModelSwitch', state.enableModelSwitchFlag)
    emit('enableModelSwitch', {
      layerId: props.layerId,
      sublayerId: props.sublayerId,
      enableModelSwitch: state.enableModelSwitchFlag
    })
  }

  /**
   * 是否开启模型外包盒
   */
  const enableModelBoundingBox = () => {
    if (innerLayer) {
      innerLayer.debugShowBoundingVolume = state.enableModelBoundingBoxFlag
    }
    _updateExtendProps('debugShowBoundingVolume', state.enableModelBoundingBoxFlag)
  }

  /**
   * 获取模型网格点绘制参数
   * @return {Object} 模型网格点绘制参数
   */
  const _getCoordinateGridConfig = (): object => {
    if (innerLayer) {
      // 获取模型原点坐标和其他三个方向坐标
      const center = innerLayer.root.boundingVolume.boundingVolume.center
      const halfAxes = innerLayer.root.boundingVolume.boundingVolume.halfAxes

      const halfAxesX = Cesium.Matrix3.getColumn(halfAxes, 0, new Cesium.Cartesian3())
      const halfAxesY = Cesium.Matrix3.getColumn(halfAxes, 1, new Cesium.Cartesian3())
      const halfAxesZ = Cesium.Matrix3.getColumn(halfAxes, 2, new Cesium.Cartesian3())

      // 单位法向量
      const normalizeX = Cesium.Cartesian3.normalize(halfAxesX, new Cesium.Cartesian3())
      const normalizeY = Cesium.Cartesian3.normalize(halfAxesY, new Cesium.Cartesian3())
      const normalizeZ = Cesium.Cartesian3.normalize(halfAxesZ, new Cesium.Cartesian3())

      // 模型网格边界四个点坐标
      const southWestBottom = Cesium.Cartesian3.subtract(center, halfAxesX, new Cesium.Cartesian3())
      Cesium.Cartesian3.subtract(southWestBottom, halfAxesY, southWestBottom)
      Cesium.Cartesian3.subtract(southWestBottom, halfAxesZ, southWestBottom)

      const southWestTop = Cesium.Cartesian3.subtract(center, halfAxesX, new Cesium.Cartesian3())
      Cesium.Cartesian3.subtract(southWestTop, halfAxesY, southWestTop)
      Cesium.Cartesian3.add(southWestTop, halfAxesZ, southWestTop)

      const southEastBottom = Cesium.Cartesian3.add(center, halfAxesX, new Cesium.Cartesian3())
      Cesium.Cartesian3.subtract(southEastBottom, halfAxesY, southEastBottom)
      Cesium.Cartesian3.subtract(southEastBottom, halfAxesZ, southEastBottom)

      const northWestBottom = Cesium.Cartesian3.subtract(center, halfAxesX, new Cesium.Cartesian3())
      Cesium.Cartesian3.add(northWestBottom, halfAxesY, northWestBottom)
      Cesium.Cartesian3.subtract(northWestBottom, halfAxesZ, northWestBottom)
      return {
        boundaryCoordinates: {
          southWestBottom,
          southWestTop,
          southEastBottom,
          northWestBottom
        },
        unitVector: {
          normalizeX,
          normalizeY,
          normalizeZ
        }
      }
    }
    return null
  }

  /**
   * 绘制模型坐标网格
   * @param {Object} drawConfig 模型网格点绘制参数
   * @param {String} type 绘制类型，'coordinate': 坐标轴风格，'grid': 棋盘网格风格
   */
  const _drawCoordinateGrid = (drawConfig, type) => {
    switch (type) {
      case 'coordinate':
      default:
        // 坐标网格风格1，通过两个点和线段数，绘制坐标网格
        _drawGridStyleForCoordinate(drawConfig)
        break
      case 'grid':
        // 坐标网格风格2，绘制平面网格
        _drawGridStyleForGrid(drawConfig)
        break
    }
  }

  const _drawGridStyle = (centerPosition, position1, position2, gridNum1, gridNum2) => {
    // position1每一份坐标向量
    const averagePosition1 = Cesium.Cartesian3.divideByScalar(
      Cesium.Cartesian3.subtract(position1, centerPosition, new Cesium.Cartesian3()),
      gridNum1,
      new Cesium.Cartesian3()
    )
    // position2每一份坐标向量
    const averagePosition2 = Cesium.Cartesian3.divideByScalar(
      Cesium.Cartesian3.subtract(position2, centerPosition, new Cesium.Cartesian3()),
      gridNum2,
      new Cesium.Cartesian3()
    )
    for (let i = 0; i <= gridNum1; i++) {
      const linePosition1 = Cesium.Cartesian3.add(
        centerPosition,
        Cesium.Cartesian3.multiplyByScalar(averagePosition1, i, new Cesium.Cartesian3()),
        new Cesium.Cartesian3()
      )
      for (let j = 0; j <= gridNum2; j++) {
        const linePosition2 = Cesium.Cartesian3.add(
          position2,
          Cesium.Cartesian3.multiplyByScalar(averagePosition1, i, new Cesium.Cartesian3()),
          new Cesium.Cartesian3()
        )
        // 绘制线
        _addGraphicPolyline([linePosition1, linePosition2])
        const linePositionNew1 = Cesium.Cartesian3.add(
          centerPosition,
          Cesium.Cartesian3.multiplyByScalar(averagePosition2, j, new Cesium.Cartesian3()),
          new Cesium.Cartesian3()
        )
        const linePositionNew2 = Cesium.Cartesian3.add(
          position1,
          Cesium.Cartesian3.multiplyByScalar(averagePosition2, j, new Cesium.Cartesian3()),
          new Cesium.Cartesian3()
        )
        // 绘制线
        _addGraphicPolyline([linePositionNew1, linePositionNew2])
      }
    }
  }

  const _drawGridStyleForCoordinate = drawConfig => {
    const {
      boundaryCoordinates: { southWestBottom, southWestTop, southEastBottom, northWestBottom },
      unitVector
    } = drawConfig
    // 获取两点之间的距离计算刻度
    const distanceX = Cesium.Cartesian3.distance(southWestBottom, southEastBottom)
    const distanceY = Cesium.Cartesian3.distance(southWestBottom, northWestBottom)
    const distanceZ = Cesium.Cartesian3.distance(southWestBottom, southWestTop)
    // 获取最小值
    const minDistance = Math.min.apply(null, [distanceX, distanceY, distanceZ])
    // 获取最大值
    const maxDistance = Math.max.apply(null, [distanceX, distanceY, distanceZ])
    // 获取中间值
    const midDistance = [distanceX, distanceY, distanceZ].find(item => item !== maxDistance && item !== minDistance)
    let midScale
    let minScale
    // 默认绘制10个刻度
    const maxScale = Math.ceil(maxDistance / 10)
    // 以最大值作为刻度标准
    midScale = Math.ceil(midDistance / maxScale)
    midScale = midScale > 1 ? maxScale : Math.ceil(midDistance)
    minScale = Math.ceil(minDistance / maxScale)
    minScale = minScale > 1 ? maxScale : Math.ceil(minDistance)
    // 获取xyz坐标对应的刻度
    const scaleX = [maxDistance, midDistance, minDistance].find(item => item === distanceX)
    const scaleY = [maxDistance, midDistance, minDistance].find(item => item === distanceY)
    const scaleZ = [maxDistance, midDistance, minDistance].find(item => item === distanceZ)
    const scaleRelation = {}
    scaleRelation[maxDistance] = maxScale
    scaleRelation[midDistance] = midScale
    scaleRelation[minDistance] = minScale

    // 绘制x线
    _drawCoordinateGridStyle(southWestBottom, southEastBottom, 'x', scaleRelation[scaleX], unitVector)
    // 绘制y线
    _drawCoordinateGridStyle(southWestBottom, northWestBottom, 'y', scaleRelation[scaleY], unitVector)
    // 绘制z线
    _drawCoordinateGridStyle(southWestBottom, southWestTop, 'z', scaleRelation[scaleZ], unitVector)
    // 添加(0,0)text
    _addOriginalPoint(southWestBottom, unitVector)
  }

  const _drawGridStyleForGrid = drawConfig => {
    const { gridNumX, gridNumY, gridNumZ } = state
    const {
      boundaryCoordinates: { southWestBottom, southWestTop, southEastBottom, northWestBottom }
    } = drawConfig
    _drawGridStyle(southWestBottom, southEastBottom, northWestBottom, gridNumX, gridNumY)
    _drawGridStyle(southWestBottom, southEastBottom, southWestTop, gridNumX, gridNumZ)
    _drawGridStyle(southWestBottom, northWestBottom, southWestTop, gridNumY, gridNumZ)
  }

  const _drawCoordinateGridStyle = (startPosition, endPosition, direction, gridLength, unitVector) => {
    // 绘制轴线
    const end = Cesium.Cartesian3.add(
      endPosition,
      Cesium.Cartesian3.multiplyByScalar(
        Cesium.Cartesian3.normalize(
          Cesium.Cartesian3.subtract(endPosition, startPosition, new Cesium.Cartesian3()),
          new Cesium.Cartesian3()
        ),
        gridLength,
        new Cesium.Cartesian3()
      ),
      new Cesium.Cartesian3()
    )
    _addGraphicPolylineArrow([startPosition, end])
    // 两点间的距离
    const distance = Cesium.Cartesian3.distance(endPosition, startPosition)
    state.extrudedHeight = gridLength
    // 绘制刻度线和刻度值
    switch (direction) {
      case 'x':
        for (let i = 1; i <= Math.floor(distance / gridLength); i++) {
          // 绘制X刻度线和刻度值
          _addLineAndTextX(
            startPosition,
            i === Math.floor(distance / gridLength) ? Math.floor(distance) : i * gridLength,
            unitVector
          )
        }
        break
      case 'y':
        for (let i = 1; i <= Math.floor(distance / gridLength); i++) {
          // 绘制Y刻度线和刻度值
          _addLineAndTextY(
            startPosition,
            i === Math.floor(distance / gridLength) ? Math.floor(distance) : i * gridLength,
            unitVector
          )
        }
        break
      case 'z':
        for (let i = 1; i <= Math.floor(distance / gridLength); i++) {
          // 绘制Z刻度线和刻度值
          _addLineAndTextZ(
            startPosition,
            i === Math.floor(distance / gridLength) ? Math.floor(distance) : i * gridLength,
            unitVector
          )
        }
        break
      default:
        break
    }
  }

  const _addGraphicPolylineArrow = positions => {
    const polylineGraphic = new zondy.cesium.Graphic({
      // 类型
      type: 'polyline',
      // 几何数组
      positions,
      // 样式
      style: {
        // 箭头线材质
        material: Cesium.Material.fromType('PolylineArrow', {
          // 颜色
          color: Cesium.Color.AQUA
        }),
        // 宽度
        width: 4,
        // 深度测试
        depthTest: true
      }
    })
    // 将标绘添加入标绘图层
    graphicsLayer.addGraphic(polylineGraphic)
  }

  const _addOriginalPoint = (southWestBottom, unitVector) => {
    const { extrudedHeight } = state
    const { normalizeX, normalizeZ } = unitVector
    const OriginalPointPosition1 = southWestBottom
    const OriginalPointPosition2 = Cesium.Cartesian3.subtract(
      Cesium.Cartesian3.add(
        OriginalPointPosition1,
        Cesium.Cartesian3.multiplyByScalar(normalizeX, extrudedHeight, new Cesium.Cartesian3()),
        new Cesium.Cartesian3()
      ),
      Cesium.Cartesian3.multiplyByScalar(normalizeZ, extrudedHeight, new Cesium.Cartesian3()),
      new Cesium.Cartesian3()
    )
    _addGraphicText([OriginalPointPosition1, OriginalPointPosition2], '(0,0,0)')
  }

  const _addGraphicText = (positions, text) => {
    const { extrudedHeight } = state
    const textGraphic = new zondy.cesium.Graphic({
      // 类型
      type: 'wall',
      // 几何点数组
      positions,
      // 样式
      style: {
        extrudedHeight,
        height: Cesium.Cartographic.fromCartesian(positions[1]).height,
        // 材质类型
        materialType: 'text',
        // 材质
        material: {
          // 文字
          text,
          // 文字颜色
          fillColor: Cesium.Color.AQUA,
          font: 'bolder 10px MicroSoft YaHei'
        }
      }
    })
    // 将标绘点添加入标绘图层
    graphicsLayer.addGraphic(textGraphic)
  }

  // 通过原点坐标和偏移量添加X方向刻度线和刻度值
  const _addLineAndTextX = (startPosition, value, unitVector) => {
    const { scaleLength, extrudedHeight } = state
    const { normalizeX, normalizeZ } = unitVector
    // 计算刻度线两点坐标
    const linePosition1 = Cesium.Cartesian3.add(
      startPosition,
      Cesium.Cartesian3.multiplyByScalar(normalizeX, value, new Cesium.Cartesian3()),
      new Cesium.Cartesian3()
    )
    const linePosition2 = Cesium.Cartesian3.subtract(
      linePosition1,
      Cesium.Cartesian3.multiplyByScalar(normalizeZ, scaleLength, new Cesium.Cartesian3()),
      new Cesium.Cartesian3()
    )
    // 计算刻度值两点坐标
    const textPosition1 = Cesium.Cartesian3.subtract(
      linePosition2,
      Cesium.Cartesian3.multiplyByScalar(normalizeX, extrudedHeight / 2, new Cesium.Cartesian3()),
      new Cesium.Cartesian3()
    )
    const textPosition2 = Cesium.Cartesian3.subtract(
      Cesium.Cartesian3.add(
        textPosition1,
        Cesium.Cartesian3.multiplyByScalar(normalizeX, extrudedHeight, new Cesium.Cartesian3()),
        new Cesium.Cartesian3()
      ),
      Cesium.Cartesian3.multiplyByScalar(normalizeZ, extrudedHeight, new Cesium.Cartesian3()),
      new Cesium.Cartesian3()
    )
    _addGraphicPolyline([linePosition1, linePosition2])
    _addGraphicText([textPosition1, textPosition2], value)
  }

  const _addGraphicPolyline = positions => {
    const polylineGraphic = new zondy.cesium.Graphic({
      // 类型
      type: 'polyline',
      // 几何数组
      positions,
      // 样式
      style: {
        // 颜色
        color: Cesium.Color.AQUA,
        // 宽度
        width: 1,
        // 深度测试
        depthTest: true
      }
    })
    // 将标绘添加入标绘图层
    graphicsLayer.addGraphic(polylineGraphic)
  }

  // 通过原点坐标和偏移量添加Y方向刻度线和刻度值
  const _addLineAndTextY = (startPosition, value, unitVector) => {
    const { scaleLength, extrudedHeight } = state
    const { normalizeX, normalizeY, normalizeZ } = unitVector
    // 计算刻度线两点坐标
    const linePosition1 = Cesium.Cartesian3.add(
      startPosition,
      Cesium.Cartesian3.multiplyByScalar(normalizeY, value, new Cesium.Cartesian3()),
      new Cesium.Cartesian3()
    )
    const linePosition2 = Cesium.Cartesian3.add(
      linePosition1,
      Cesium.Cartesian3.multiplyByScalar(normalizeZ, scaleLength, new Cesium.Cartesian3()),
      new Cesium.Cartesian3()
    )
    // 计算刻度值两点坐标
    const textPosition1 = Cesium.Cartesian3.add(
      Cesium.Cartesian3.subtract(
        linePosition2,
        Cesium.Cartesian3.multiplyByScalar(normalizeX, extrudedHeight / 2, new Cesium.Cartesian3()),
        new Cesium.Cartesian3()
      ),
      Cesium.Cartesian3.multiplyByScalar(normalizeZ, extrudedHeight, new Cesium.Cartesian3()),
      new Cesium.Cartesian3()
    )
    const textPosition2 = Cesium.Cartesian3.subtract(
      Cesium.Cartesian3.add(
        textPosition1,
        Cesium.Cartesian3.multiplyByScalar(normalizeX, extrudedHeight, new Cesium.Cartesian3()),
        new Cesium.Cartesian3()
      ),
      Cesium.Cartesian3.multiplyByScalar(normalizeZ, extrudedHeight, new Cesium.Cartesian3()),
      new Cesium.Cartesian3()
    )
    _addGraphicPolyline([linePosition1, linePosition2])
    _addGraphicText([textPosition1, textPosition2], value)
  }

  // 通过原点坐标和偏移量添加Z方向刻度线和刻度值
  const _addLineAndTextZ = (startPosition, value, unitVector) => {
    const { scaleLength, extrudedHeight } = state
    const { normalizeX, normalizeZ } = unitVector
    // 计算刻度线两点坐标
    const linePosition1 = Cesium.Cartesian3.add(
      startPosition,
      Cesium.Cartesian3.multiplyByScalar(normalizeZ, value, new Cesium.Cartesian3()),
      new Cesium.Cartesian3()
    )
    const linePosition2 = Cesium.Cartesian3.add(
      linePosition1,
      Cesium.Cartesian3.multiplyByScalar(normalizeX, scaleLength, new Cesium.Cartesian3()),
      new Cesium.Cartesian3()
    )
    // 计算刻度值两点坐标
    const textPosition1 = Cesium.Cartesian3.add(
      linePosition2,
      Cesium.Cartesian3.multiplyByScalar(normalizeZ, extrudedHeight / 2, new Cesium.Cartesian3()),
      new Cesium.Cartesian3()
    )
    const textPosition2 = Cesium.Cartesian3.add(
      Cesium.Cartesian3.subtract(
        textPosition1,
        Cesium.Cartesian3.multiplyByScalar(normalizeZ, extrudedHeight, new Cesium.Cartesian3()),
        new Cesium.Cartesian3()
      ),
      Cesium.Cartesian3.multiplyByScalar(normalizeX, extrudedHeight, new Cesium.Cartesian3()),
      new Cesium.Cartesian3()
    )
    _addGraphicPolyline([linePosition1, linePosition2])
    _addGraphicText([textPosition1, textPosition2], value)
  }

  const enableModelCoordinateGrid = () => {
    const gridConfig = _getCoordinateGridConfig()
    _drawCoordinateGrid(gridConfig, state.modelCoordinateGridStyle)
  }

  const changeModelCoordinateGridStyle = modelCoordinateGridStyle => {
    state.modelCoordinateGridStyle = modelCoordinateGridStyle
    graphicsLayer.removeAllGraphic()
    enableModelCoordinateGrid()
  }

  return {
    ...toRefs(state),
    changeMmaximumScreenSpaceError,
    changeMaximumMemoryUsage,
    changeModelShadowLight,
    enableModelPopUp,
    enableModelSwitch,
    enableModelBoundingBox,
    enableModelCoordinateGrid,
    changeModelCoordinateGridStyle,
    handleLayerSelectChange
  }
}
