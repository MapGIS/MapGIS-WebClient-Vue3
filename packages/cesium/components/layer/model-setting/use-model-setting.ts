import { reactive, toRefs, onMounted, watch, computed } from 'vue'
import type { SetupContext } from 'vue'
import type { ModelSettingProps, ModelSettingEmits } from './types'
import { useScene } from '@mapgis/webclient-vue3-cesium-hooks'
import { getInnerLayerAsync, isSublayer } from '@mapgis/webclient-vue3-common-utils'
import { LayerType, SubLayerType } from '@mapgis/webclient-common'

export const useModelSetting = (
  props: ModelSettingProps,
  emit: SetupContext<ModelSettingEmits>['emit'],
  layerSelectRef
) => {
  const { sceneViewCesium, zondy, viewer, Cesium } = useScene()

  // 状态数据
  const state = reactive({
    selectedLayerId: '',
    layerId: props.layerId,
    sublayerId: props.sublayerId,
    isRegisterLayerAddEvent: false,
    maximumScreenSpaceError: 16,
    maximumMemoryUsage: 512,
    modelShadowLight: 0.2,
    enableModelPopupFlag: false,
    enableModelSwitchFlag: false,
    enableModelBoundingBoxFlag: false,
    enableModelCoordinateGridFlag: false,
    enablePbrLightingFlag: true,
    scaleLength: 15,
    extrudedHeight: 25,
    gridNumX: 15,
    gridNumY: 6,
    gridNumZ: 10,
    modelCoordinateGridStyle: 'coordinate',
    // 模型设置图层标题对
    settingLayerTitlePair: { title: '', tip: '' },
    // 图层类型列表
    layerTypes: [LayerType.M3DModelCache, LayerType.cesium3DTilesModelCache],
    // 子图层类型列表
    sublayerTypes: [SubLayerType.IGSSceneSub, SubLayerType.IGSSceneSubM3DCache]
  })

  // 模型设置图层
  let settingLayer = props.layer
  // 模型设置Inner图层
  let settingInnerLayer
  const graphicsLayer = new zondy.cesium.GraphicsLayer(viewer, {})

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
      settingLayer = props.layer
      _init()
    }
  )

  // 组件加载完毕事件
  onMounted(() => {
    _init()
  })

  /**
   * 模型缓存图层选择改变
   */
  function handleLayerSelectChange() {
    settingLayer = layerSelectRef.value.getSelectLayers()[0]
    _init()
  }

  /**
   * @description 修改模型的最大屏幕空间误差参数
   * @param {Number} maximumScreenSpaceError 最大屏幕空间误差参数
   */
  function changeMaximumScreenSpaceError(maximumScreenSpaceError: number) {
    if (settingInnerLayer) {
      settingInnerLayer.maximumScreenSpaceError = maximumScreenSpaceError
    }
    _updateExtensionOptionsProps('maximumScreenSpaceError', maximumScreenSpaceError)
  }

  /**
   * @description 修改模型的最大内存使用量
   * @param {Number} maximumMemoryUsage 最大内存使用量
   */
  function changeMaximumMemoryUsage(maximumMemoryUsage: number) {
    if (settingInnerLayer) {
      /*
       * feat(7438):  模型变换等组件模型缓存类型要支持3D Tiles
       * 修改说明: 模型设置组件中，设置模型的最大内存使用量时，需要做一次单位转换，将MB转为Bytes，1MB等于1024×1024字节，即1,048,576字节
       * 版权所有: 武汉中地数码科技有限公司
       * 修改人: 杨琨 2025-7-22
       */
      settingInnerLayer.cacheBytes = maximumMemoryUsage * 1048576
    }
    _updateExtensionOptionsProps('cacheBytes', maximumMemoryUsage)
  }

  /**
   * @description 修改模型的阴影区域亮度
   * @param {Number} modelShadowLight 模型的阴影区域亮度
   */
  function changeModelShadowLight(modelShadowLight: number) {
    if (settingInnerLayer) {
      settingInnerLayer.imageBasedLighting.luminanceAtZenith = modelShadowLight
    }
    _updateExtendProps('luminanceAtZenith', modelShadowLight)
  }

  /**
   * @description 是否启用模型拾取
   */
  function enableModelPopup() {
    _updateExtendProps('enableModelPopup', state.enableModelPopupFlag)
    emit('enableModelPopup', {
      layerId: props.layerId,
      sublayerId: props.sublayerId,
      enableModelPopup: state.enableModelPopupFlag
    })
  }

  /**
   * @description 是否启用模型多模态切换
   */
  function enableModelSwitch() {
    _updateExtendProps('enableModelSwitch', state.enableModelSwitchFlag)
    emit('enableModelSwitch', {
      layerId: props.layerId,
      sublayerId: props.sublayerId,
      enableModelSwitch: state.enableModelSwitchFlag
    })
  }

  /**
   * @description 是否开启模型外包盒
   */
  function enableModelBoundingBox() {
    if (settingInnerLayer) {
      settingInnerLayer.debugShowBoundingVolume = state.enableModelBoundingBoxFlag
    }
    _updateExtensionOptionsProps('debugShowBoundingVolume', state.enableModelBoundingBoxFlag)
  }

  /**
   * @description 是否开启PBR光照
   */
  function enablePbrLightingSwitch() {
    if (settingInnerLayer) {
      settingInnerLayer.enablePbrLighting = state.enablePbrLightingFlag
    }
    _updateExtensionOptionsProps('enablePbrLighting', state.enablePbrLightingFlag)
  }

  /**
   * @description 是否开启坐标网格
   */
  function enableModelCoordinateGrid() {
    _updateExtendProps('enableModelCoordinate', state.enableModelCoordinateGridFlag)
    if (!state.enableModelCoordinateGridFlag) {
      graphicsLayer.removeAllGraphic()
      return
    }
    const gridConfig = _getCoordinateGridConfig()
    _drawCoordinateGrid(gridConfig, state.modelCoordinateGridStyle)
  }

  /**
   * @description 修改坐标网格样式
   */
  function changeModelCoordinateGridStyle(modelCoordinateGridStyle) {
    _updateExtendProps('modelCoordinateGridStyle', state.modelCoordinateGridStyle)
    state.modelCoordinateGridStyle = modelCoordinateGridStyle
    graphicsLayer.removeAllGraphic()
    enableModelCoordinateGrid()
  }

  /**
   * 更新图层对象的extendProps属性
   * @param {String} key 属性名称
   * @param {any} value 属性值
   */
  function _updateExtendProps(key: string, value: any) {
    if (settingLayer && settingLayer.extendProps) {
      settingLayer.extendProps[key] = value
    }
  }

  /**
   * 更新图层对象的extensionOptions属性
   * @param {String} key 属性名称
   * @param {any} value 属性值
   */
  function _updateExtensionOptionsProps(key: string, value: any) {
    if (settingLayer && settingLayer.extensionOptions) {
      settingLayer.extensionOptions[key] = value
    }
  }

  /**
   * 获取模型网格点绘制参数
   * @return {Object} 模型网格点绘制参数
   */
  function _getCoordinateGridConfig() {
    if (settingInnerLayer) {
      // 获取模型原点坐标和其他三个方向坐标
      const center = settingInnerLayer.root.boundingVolume.boundingVolume.center
      const halfAxes = settingInnerLayer.root.boundingVolume.boundingVolume.halfAxes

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

      // 计算模型各轴长度
      const lengthX = Cesium.Cartesian3.magnitude(halfAxesX) * 2
      const lengthY = Cesium.Cartesian3.magnitude(halfAxesY) * 2
      const lengthZ = Cesium.Cartesian3.magnitude(halfAxesZ) * 2

      // 可以分别设置各轴的刻度线长度
      const scaleLengthX = Math.max(lengthX * 0.05, 1)
      const scaleLengthY = Math.max(lengthY * 0.05, 1)
      const scaleLengthZ = Math.max(lengthZ * 0.05, 1)
      // 取三个轴的最小刻度线长度
      const minSize = Math.min(scaleLengthX, scaleLengthY, scaleLengthZ)

      // 限制scaleLength在合理范围内
      state.scaleLength = Math.min(Math.max(minSize * 0.5, 1), 100)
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
  function _drawCoordinateGrid(drawConfig, type) {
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

  function _drawGridStyle(centerPosition, position1, position2, gridNum1, gridNum2) {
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

  function _drawGridStyleForCoordinate(drawConfig) {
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

  function _drawGridStyleForGrid(drawConfig) {
    const { gridNumX, gridNumY, gridNumZ } = state
    const {
      boundaryCoordinates: { southWestBottom, southWestTop, southEastBottom, northWestBottom }
    } = drawConfig
    _drawGridStyle(southWestBottom, southEastBottom, northWestBottom, gridNumX, gridNumY)
    _drawGridStyle(southWestBottom, southEastBottom, southWestTop, gridNumX, gridNumZ)
    _drawGridStyle(southWestBottom, northWestBottom, southWestTop, gridNumY, gridNumZ)
  }

  function _drawCoordinateGridStyle(startPosition, endPosition, direction, gridLength, unitVector) {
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

  function _addGraphicPolylineArrow(positions) {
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

  function _addOriginalPoint(southWestBottom, unitVector) {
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

  function _addGraphicText(positions, text) {
    const { extrudedHeight } = state
    const textGraphic = new zondy.cesium.Graphic({
      // 类型
      type: 'wall',
      // 几何点数组
      positions,
      // 样式
      style: {
        extrudedHeight,
        offsetHeight: Cesium.Cartographic.fromCartesian(positions[1]).height,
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
  function _addLineAndTextX(startPosition, value, unitVector) {
    const { scaleLength, extrudedHeight } = state
    const { normalizeX, normalizeZ } = unitVector
    // 计算刻度线两点坐标
    const linePosition1 = Cesium.Cartesian3.add(
      startPosition,
      Cesium.Cartesian3.multiplyByScalar(normalizeX, value, new Cesium.Cartesian3()),
      new Cesium.Cartesian3()
    )
    // 对normalizeZ进行取反
    const tempNormalizeZ = Cesium.Cartesian3.negate(normalizeZ, new Cesium.Cartesian3())
    const linePosition2 = Cesium.Cartesian3.subtract(
      linePosition1,
      Cesium.Cartesian3.multiplyByScalar(tempNormalizeZ, scaleLength, new Cesium.Cartesian3()),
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

  function _addGraphicPolyline(positions) {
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
  function _addLineAndTextY(startPosition, value, unitVector) {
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

  // 通过原点坐标和偏移量添加Z方向刻度线和刻度值
  function _addLineAndTextZ(startPosition, value, unitVector) {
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

  /**
   * 根据传入的layerId、sublayerId和layer来构造组件的必要参数，组件加载完毕或者layerId等发生变化都会触发该方法
   */
  function _init() {
    getInnerLayerAsync({
      layerId: props.layerId,
      sublayerId: props.sublayerId,
      layer: settingLayer,
      view: sceneViewCesium,
      zondy,
      callback: result => {
        settingLayer = result.layer
        settingInnerLayer = result.innerLayer

        _initLayerTitlePair()

        // 初始化界面参数
        state.maximumScreenSpaceError = settingLayer.extensionOptions?.maximumScreenSpaceError || 16
        state.maximumMemoryUsage = settingLayer.extensionOptions?.cacheBytes || 512
        state.modelShadowLight = settingLayer.extendProps?.luminanceAtZenith || 0.2
        state.enableModelPopupFlag = settingLayer.extendProps?.enableModelPopup || false
        state.enableModelSwitchFlag = settingLayer.extendProps?.enableModelSwitch || false
        state.enableModelBoundingBoxFlag = settingLayer.extensionOptions?.debugShowBoundingVolume || false
        state.enableModelCoordinateGridFlag = settingLayer.extendProps?.enableModelCoordinate || false
        state.modelCoordinateGridStyle = settingLayer.extendProps?.modelCoordinateGridStyle || 'coordinate'
        state.enablePbrLightingFlag = settingLayer.extensionOptions?.enablePbrLighting || true
      }
    })
  }

  // 模型变换图层标题对
  function _initLayerTitlePair() {
    if (settingLayer) {
      if (isSublayer(settingLayer, zondy)) {
        state.settingLayerTitlePair = {
          title: settingLayer.title,
          tip: `${settingLayer.layer.title}/${settingLayer.title}`
        }
      } else {
        state.settingLayerTitlePair = {
          title: settingLayer.title,
          tip: settingLayer.title
        }
      }
    }
  }

  return {
    ...toRefs(state),
    showLayerSelect,
    handleLayerSelectChange,
    changeMaximumScreenSpaceError,
    changeMaximumMemoryUsage,
    changeModelShadowLight,
    enableModelPopup,
    enableModelSwitch,
    enableModelBoundingBox,
    enableModelCoordinateGrid,
    enablePbrLightingSwitch,
    changeModelCoordinateGridStyle
  }
}
