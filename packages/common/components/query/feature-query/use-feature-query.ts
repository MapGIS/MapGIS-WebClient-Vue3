import { computed, inject, onMounted, onUnmounted, reactive, toRefs } from 'vue'
import type { SetupContext } from 'vue'
import type { FeatureQueryProps, FeatureQueryEmits } from './types'
import { useView, useLayers, useSketchEditor } from '@mapgis/webclient-vue3-common-hooks'
import { deepClone, isScene, findLayerById } from '@mapgis/webclient-vue3-common-utils'
import type { IAttributeTableOption, IAttributeTableListExhibition } from '@mapgis/webclient-vue3-common-utils'
import { uuid } from '@mapgis/webclient-vue3-ui-utils'
import {
  Geometry,
  SketchStyle,
  Color,
  SimpleMarkerSymbol,
  SimpleLineSymbol,
  SimpleFillSymbol
} from '@mapgis/webclient-common'
import { lineString, polygon, point } from '@turf/helpers'
import booleanDisjoint from '@turf/boolean-disjoint'
import booleanContains from '@turf/boolean-contains'

export const useFeatureQuery = (props: FeatureQueryProps, emit: SetupContext<FeatureQueryEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'props' and 'emit' variable starts being actually used in the future, please remove them.
  void props
  void emit

  const { viewState, zondy, map } = useView()
  const { LayerType, SubLayerType, GeometryType } = zondy.enum
  const { layerList } = useLayers(viewState.view)
  const Cesium = inject('Cesium', null)

  const {
    addPoint,
    addCircle,
    addPolyline,
    addPolygon,
    addRectangle,
    asyncDrawWrapper,
    removeAllDraw,
    stopDraw,
    setSketchStyle
  } = useSketchEditor(viewState.view, viewState.engine, { editable: false })

  const state = reactive({
    // 查询类型
    queryTypes: props.queryTypes,
    // 查询几何
    geometry: props.geometry,
    // 供查询的图层列表
    layerList: props.layerList,
    // 是否开启连续绘制
    continuous: props.continuous,
    // 是否显示查询区域
    showQueryGeometry: props.showQueryGeometry,
    // 绘制样式
    style: props.style,
    // 几何缓冲的距离
    tolerance: props.tolerance,
    // 当前激活的查询类型
    activeQueryType: '',
    // 是否手动输入缓冲区距离
    showNearDistanceInput: false,
    // 手动输入的缓冲半径信息
    nearDistanceInfo: {
      nearDistance: 1,
      nearDistanceUnit: 'pixel'
    },
    // 是否显示图层列表
    isShowLayerList: false,
    // 图层列表勾选的key
    checkedKeys: [],
    // 图层列表中父节点的key
    parentKeys: []
  })

  // 缓冲半径滑动条显示刻度
  const sliderMarks = {
    1: '1',
    2: '2',
    5: '5',
    10: '10',
    20: '20'
  }

  // 手动输入缓冲半径单位选项
  const unitArrayOptions = [
    { label: '像素', value: 'pixel' },
    { label: '厘米', value: 'centimeter' },
    { label: '米', value: 'meter' },
    { label: '千米', value: 'kilometer' }
  ]

  // 树节点中key和title的对应关系对象
  let treeNodeTitleMap = {}

  // 是否显示缓冲半径设置面板，仅有绘制点和线时，才显示缓冲半径设置面板
  const showToleranceSettingPanel = computed(() => {
    return ['Point', 'Polyline'].includes(state.activeQueryType)
  })

  // 当前地图模式下展示的查询类型
  const currentQueryTypes = computed(() => {
    return state.queryTypes.filter(queryType => queryType[viewState.viewMode])
  })

  // 树组件展示的图层列表
  const layerListTree = computed(() => {
    let layerListClone
    if (state.layerList.length) {
      layerListClone = deepClone(state.layerList)
    } else {
      layerListClone = deepClone(layerList.value)
    }
    treeNodeTitleMap = {}
    return _getTreeLayers(
      layerListClone,
      [LayerType.ArcGISMapImage, LayerType.IGSMapImage, LayerType.IGSFeature, LayerType.IGSScene],
      [SubLayerType.IGSSceneSubM3DCache, SubLayerType.IGSMapImageSub]
    )
  })

  onMounted(() => {
    _init()
  })

  onUnmounted(() => {
    clear()
  })

  /**
   * 点击查询类型事件
   * @param item 当前激活的查询类型信息
   */
  async function handleCommandClick(item) {
    // 设置当前激活的绘制类型
    state.activeQueryType = item.id
    // 激活绘制工具进行绘制
    const geometry = await asyncDrawWrapper(_getDrawCallback(item.id))

    // 如果开启显示绘制区域则保留绘制
    if (!state.showQueryGeometry) {
      removeAllDraw()
    }

    // 停止绘制
    stopDraw()

    // 构造查询条件
    _getQueryOptions(geometry)

    // 如果开启了连续绘制则再次执行
    if (state.continuous) {
      handleCommandClick(item)
    }
  }

  /**
   * 清除绘制
   */
  function handleClearDrawClick() {
    // 停止绘制
    stopDraw()
    // 删除绘制
    removeAllDraw()
    // 重置当前绘制类型
    state.activeQueryType = ''
  }

  /**
   * 显示图层列表
   */
  function handleShowLayerListClick() {
    state.isShowLayerList = !state.isShowLayerList
  }

  /**
   *
   * @param geometry Geometry对象或者Geometry.toJSON对象
   */
  function query() {
    const { geometry } = state
    let queryGeometry
    // 判断geometry的类型
    if (geometry instanceof Geometry) {
      queryGeometry = geometry
    } else {
      // 如果geometry格式不正确，不进行处理
      try {
        queryGeometry = Geometry.fromJSON(geometry)
      } catch (error) {}
    }
    queryGeometry && _getQueryOptions(queryGeometry)
  }

  /**
   * 清除绘制
   */
  function clear() {
    handleClearDrawClick()
  }

  /**
   * 组件初始化
   */
  function _init() {
    // 初始化绘制工具
    _initDrawTool()
  }

  /**
   * 初始化绘制工具
   */
  function _initDrawTool() {
    // 设置绘制样式
    _setSketchEditStyle()
  }

  /**
   * 获取草图编辑绘制样式
   * @returns 草图编辑绘制样式
   */
  function _setSketchEditStyle() {
    const { style } = state
    const sketchStyle = new SketchStyle({
      vertexStyle: new SimpleMarkerSymbol({
        color: new Color.fromColor(style.pointColor),
        size: style.pointSize
      }),
      lineStyle: new SimpleLineSymbol({
        color: new Color.fromColor(style.lineColor),
        width: style.lineWidth,
        style: style.lineStyle
      }),
      fillStyle: new SimpleFillSymbol({
        color: new Color.fromColor(style.fillColor),
        outline: new SimpleLineSymbol({
          color: new Color.fromColor(style.lineColor),
          width: state.style.lineWidth,
          style: state.style.lineStyle
        })
      })
    })
    setSketchStyle(sketchStyle)
  }

  /**
   * 根据当前选中的几何类型返回对应的绘制函数
   * @param queryType 绘制的点、线、面类型
   * @returns 绘制函数
   */
  function _getDrawCallback(queryType) {
    let drawFunction
    switch (queryType) {
      case 'Point':
        drawFunction = addPoint
        break
      case 'Circle':
        drawFunction = addCircle
        break
      case 'Rectangle':
      // 立方体先按照矩形进行绘制，草图编辑支持该类型后进行切换
      case 'Cube':
        drawFunction = addRectangle
        break
      case 'Polyline':
        drawFunction = addPolyline
        break
      case 'Polygon':
        drawFunction = addPolygon
        break
      default:
        break
    }
    return drawFunction
  }

  /**
   * @description 递归筛选图层类型
   * @param layers 要筛选类型的图层
   * @param layerTypes 要筛选的图层类型
   * @param defaultCheckedKeys 默认勾选的节点key
   * @param parentKeys 父节点key
   * @returns 符合类型的图层列表
   */
  function _getTreeLayers(
    layers,
    layerTypes,
    subLayerTypes,
    level = 1,
    layerId = undefined,
    defaultCheckedKeys = [],
    parentKeys = []
  ) {
    const layerTreeData = layers.filter(layer => {
      // 只有当layer.type为图层类型时才赋值
      if (layerTypes.includes(layer.type)) {
        layerId = layer.id
      }
      if (layer.sublayers?.length) {
        layer.sublayers = _getTreeLayers(
          layer.sublayers,
          layerTypes,
          subLayerTypes,
          level + 1,
          layerId,
          defaultCheckedKeys,
          parentKeys
        )
      }
      if (level > 1) {
        // 说明是场景图层的子图层
        if (subLayerTypes.includes(layer.type)) {
          // 组装tree组件的key值 规则parentId:currentId
          layer.key = `${layerId}:${layer.id}`
          treeNodeTitleMap[layer.key] = layer.title
          layer.visible && defaultCheckedKeys.push(layer.key)
          return true
        }
      }
      if (layerTypes.includes(layer.type) || (isScene(layer.type) && layer.sublayers?.length)) {
        layer.key = layerId
        treeNodeTitleMap[layer.key] = layer.title
        layer.visible && defaultCheckedKeys.push(layer.key)
        parentKeys.push(layer.key)
        return true
      }
    })
    // 图层列表的勾选项
    state.checkedKeys = defaultCheckedKeys
    // 记录父图层的id
    state.parentKeys = parentKeys
    return layerTreeData
  }

  /**
   *
   * @param geometry 当前绘制的几何图形对象
   */
  function _getQueryOptions(geometry) {
    // 获取当前绘制范围
    const drawRange = _getGeometryRange(geometry)

    // 获取父图层
    const parentQuerLayers = state.parentKeys.map(key => {
      const options = {
        layerId: key,
        map
      }
      const layer = findLayerById(options)
      return layer
    })

    //判断与哪些父图层有交集
    const hasQueryLayers = []
    parentQuerLayers.forEach(layer => {
      const {
        extent: { xmax, xmin, ymax, ymin }
      } = layer
      const extentPolygon = polygon([
        [
          [Number(xmin), Number(ymin)],
          [Number(xmax), Number(ymin)],
          [Number(xmax), Number(ymax)],
          [Number(xmin), Number(ymax)],
          [Number(xmin), Number(ymin)]
        ]
      ])

      // 判断交叉或者包含
      if (drawRange.geometry.type === GeometryType.point || drawRange.geometry.type === GeometryType.lineString) {
        if (!booleanDisjoint(extentPolygon, drawRange) || booleanContains(extentPolygon, drawRange)) {
          hasQueryLayers.push(layer)
        }
      } else {
        if (
          !booleanDisjoint(extentPolygon, drawRange) ||
          booleanContains(extentPolygon, drawRange) ||
          booleanContains(drawRange, extentPolygon)
        ) {
          hasQueryLayers.push(layer)
        }
      }
    })

    const exhibitionList: IAttributeTableListExhibition[] = []
    // 通过勾选的key组装子图层
    hasQueryLayers.forEach(layer => {
      const { id } = layer

      let subLayers
      // 如果有子图层则查找子图层 没有子图层则查找本身
      if (layer.subLayers?.length) {
        // 查找需要查询的子图层
        subLayers = state.checkedKeys.filter(key => key.indexOf(`${id}:`) === 0)
      } else {
        subLayers = state.checkedKeys.filter(key => key.indexOf(id) === 0)
      }

      if (subLayers.length > 0) {
        // 构造查询参数
        const attributeTableListExhibition: IAttributeTableListExhibition = {
          id: uuid(),
          name: `${layer.title} 查询结果`,
          options: [],
          activeOptionId: ''
        }
        const options: IAttributeTableOption[] = []
        let distance
        // 点和线需要计算缓冲距离
        if (showToleranceSettingPanel.value) {
          distance = _getNearDistance(geometry, layer)
        }
        subLayers.forEach(key => {
          const layerIdArr = key.split(`${id}:`)

          let option
          // 基本信息
          const baseOption = {
            id: key,
            name: treeNodeTitleMap[key],
            type: layer.type,
            url: layer.url
          }
          // 如果是子图层则获取子图层id
          if (layerIdArr.length > 1) {
            const layerId = layerIdArr[1]
            option = {
              ...baseOption,
              queryOption: {
                layerId,
                geometry,
                distance
              }
            }
          } else {
            // 判读是否包含gdbp
            if (layer.gdbp) {
              option = {
                ...baseOption,
                queryOption: {
                  gdbp: layer.gdbp,
                  geometry,
                  distance
                }
              }
            }
          }

          // 默认activeOptionId为第一个子图层
          if (!attributeTableListExhibition.activeOptionId) {
            attributeTableListExhibition.activeOptionId = key
          }

          options.push(option)
        })
        attributeTableListExhibition.options = options
        exhibitionList.push(attributeTableListExhibition)
      }
    })

    // 将组装好的查询参数传出
    emit('query-params', exhibitionList, geometry)
  }

  /**
   * 获取当前绘制的几何图形对象范围
   * @param geometry 当前绘制的几何图形对象
   * @returns 当前绘制的几何图形对象范围
   */
  function _getGeometryRange(geometry) {
    const geometryInfo = geometry.toJSON()
    let range
    switch (geometryInfo.type) {
      case GeometryType.point:
        range = point([geometryInfo.coordinates[0], geometryInfo.coordinates[1]])
        break
      case GeometryType.circle:
        const { xmax, xmin, ymax, ymin } = geometryInfo.extent
        range = polygon([
          [
            [xmin, ymin],
            [xmax, ymin],
            [xmax, ymax],
            [xmin, ymax],
            [xmin, ymin]
          ]
        ])
        break
      case GeometryType.extent:
        range = polygon([
          [
            [geometryInfo.xmin, geometryInfo.ymin],
            [geometryInfo.xmax, geometryInfo.ymin],
            [geometryInfo.xmax, geometryInfo.ymax],
            [geometryInfo.xmin, geometryInfo.ymax],
            [geometryInfo.xmin, geometryInfo.ymin]
          ]
        ])
        break
      case GeometryType.lineString:
        range = lineString(geometryInfo.coordinates.map(point => [point[0], point[1]]))
        break
      case GeometryType.polygon:
        range = polygon(geometryInfo.coordinates.map(point => point))
        break
      // 暂无此类型，草图编辑支持该类型后进行切换
      case 'Cube':
        break
      default:
        break
    }
    return range
  }

  /**
   *
   * @param geometry 当前绘制的几何图形对象
   * @param layer 计算缓冲区半径的图层
   * @returns 缓冲区半径
   */
  function _getNearDistance(geometry, layer) {
    const {
      showNearDistanceInput,
      nearDistanceInfo: { nearDistance, nearDistanceUnit },
      tolerance
    } = state

    // 默认缓冲半径，单位和图层的坐标系挂钩
    let nearDis = 0.0001
    if (layer && layer.spatialReference && layer.spatialReference.isWGS84) {
      // 设置一度代表多少米，纬度不同，数值也不同，此处取武汉附近的纬度
      const distanceUnits = 103133.845
      // 是否手动输入
      if (showNearDistanceInput) {
        switch (nearDistanceUnit) {
          case 'pixel':
          default:
            // 根据分辨率计算缓冲半径
            nearDis = _getNearDistanceByResolution(geometry, distanceUnits, nearDistance)
            break
          case 'kilometer':
            // 将千米转为米，之后计算缓冲半径
            nearDis = (nearDistance * 1000) / distanceUnits
            break
          case 'meter':
            nearDis = nearDistance / distanceUnits
            break
          case 'centimeter':
            // 将厘米转为米，之后计算缓冲半径
            nearDis = nearDistance / 100 / distanceUnits
            break
        }
      } else {
        // 非手动输入
        nearDis = _getNearDistanceByResolution(geometry, distanceUnits, tolerance)
      }
    }
    return nearDis
  }

  /**
   * 根据分辨率计算缓冲半径
   * @param geometry 当前绘制的几何图形对象
   * @param distanceUnits 缓冲半径单位
   * @param nearDistance 缓冲半径距离
   * @returns 缓冲区半径
   */
  function _getNearDistanceByResolution(geometry, distanceUnits, nearDistance) {
    const geometryInfo = geometry.toJSON()
    // 设置默认缓冲半径，单位和图层的坐标系挂钩
    let nearDis = 0.0001

    // 如果没有distanceUnits，则直接返回
    if (!distanceUnits) {
      return nearDis
    }

    const coordinate = []
    // 线类型取第一个点计算缓冲区半径
    if (geometryInfo.type === GeometryType.lineString) {
      const fristCoordinate = geometryInfo.coordinates[0]
      coordinate.push(fristCoordinate[0])
      coordinate.push(fristCoordinate[1])
    } else {
      coordinate.push(geometryInfo.coordinates[0])
      coordinate.push(geometryInfo.coordinates[1])
    }

    // 在二三维上的处理，根据分辨率计算缓冲半径
    if (viewState.viewMode === '2D') {
      // 获取到引擎视图对象
      const map = viewState.view.getInnerView()
      // 获取地图中心点经纬度
      const coord = {
        lng: coordinate[0],
        lat: coordinate[1]
      }
      // 将坐标点转换为屏幕像素坐标
      const pixel = map.project(coord)

      // 向右偏移1像素并转换回地理坐标
      const pixelRight = [pixel.x + 1, pixel.y]
      const coordRight = map.unproject(pixelRight)
      const resolutionX = coordRight.lng - coord.lng // 经度方向分辨率（度/像素）

      // 向上偏移1像素并转换回地理坐标（纬度方向）
      const pixelUp = [pixel.x, pixel.y + 1]
      const coordUp = map.unproject(pixelUp)
      const resolutionY = coord.lat - coordUp.lat // 纬度方向分辨率（度/像素）
      nearDis = ((resolutionX + resolutionY) / 2) * nearDistance
    } else {
      const zoomAndResolution = _getZoomAndResolution({
        lng: coordinate[0],
        lat: coordinate[1]
      })
      if (zoomAndResolution) {
        nearDis = (zoomAndResolution.resolution * nearDistance) / distanceUnits
      }
    }
    return nearDis
  }

  /**
   * cesium获取指定点的显示级别和分辨率
   * @param lnglat 经纬度坐标
   * @returns 当前显示级别和分辨率
   */
  function _getZoomAndResolution(lnglat) {
    const viewer = viewState.view.getInnerView()
    if (Cesium && viewer) {
      const tileList = viewer.scene.globe._surface._tilesToRender
      const coords = {
        lng: Cesium.Math.toRadians(lnglat.lng),
        lat: Cesium.Math.toRadians(lnglat.lat)
      }
      let maxLevel = -1
      let correctTile
      tileList.forEach(tile => {
        if (
          coords.lng >= tile._rectangle.west &&
          coords.lng <= tile._rectangle.east &&
          coords.lat >= tile._rectangle.south &&
          coords.lat <= tile._rectangle.north
        ) {
          if (maxLevel < tile._level) {
            maxLevel = tile._level
            correctTile = tile
          }
        }
      })
      let texelSpacing
      if (maxLevel > -1) {
        texelSpacing = 1.0 * viewer.terrainProvider.getLevelMaximumGeometricError(correctTile.level)
      }
      return {
        zoom: maxLevel,
        resolution: texelSpacing
      }
    }
  }

  return {
    ...toRefs(state),
    currentQueryTypes,
    showToleranceSettingPanel,
    layerListTree,
    sliderMarks,
    unitArrayOptions,
    handleCommandClick,
    handleClearDrawClick,
    handleShowLayerListClick,
    query,
    clear
  }
}
