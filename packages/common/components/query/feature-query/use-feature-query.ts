import { computed, onMounted, onUnmounted, reactive, toRefs, watch, onDeactivated, shallowReactive } from 'vue'
import type { SetupContext, ShallowReactive, ToRefs } from 'vue'
import {
  defaultQueryDrawStyle,
  defaultQueryAttributeTableExpandedStyle,
  defaultQueryAttributeTableCollapsedStyle
} from './types'
import type { FeatureQueryProps, FeatureQueryEmits, QueryLayerParams, QueryOtherOptions } from './types'
import { useView, useSketchEditor, useQueryResult } from '@mapgis/webclient-vue3-common-hooks'
import { isSublayer } from '@mapgis/webclient-vue3-common-utils'
import {
  Geometry,
  SketchStyle,
  Color,
  SimpleMarkerSymbol,
  SimpleLineSymbol,
  SimpleFillSymbol
} from '@mapgis/webclient-common'
import { cloneDeep } from 'lodash-es'
import { lineString, polygon, point } from '@turf/helpers'
import booleanDisjoint from '@turf/boolean-disjoint'
import booleanContains from '@turf/boolean-contains'

export const useFeatureQuery = (
  props: FeatureQueryProps,
  emit: SetupContext<FeatureQueryEmits>['emit'],
  layerSelectRef
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { viewState, zondy } = useView()
  const {
    queryResult,
    attributeTableContainerElement,
    tryOpenAttributeTable,
    getAttributeTableMaxHeight,
    destroyAttributeTable,
    updateAttributeTableStyle
  } = useQueryResult(props)

  const { Feature } = zondy
  const { LayerType, SubLayerType, GeometryType } = zondy.enum

  const {
    getGraphicsLayer,
    addPoint,
    addCircle,
    addPolyline,
    addPolygon,
    addRectangle,
    asyncDrawWrapper,
    removeAllDraw,
    stopDraw,
    setSketchStyle
  } = useSketchEditor(viewState, { editable: false })

  const state = reactive({
    // 查询功能项列表
    queryItems: props.queryItems,
    // 查询图层ID选择列表
    selectedQueryLayerIds: [],
    // 查询图层选择模式
    queryLayerSelectMode: props.queryLayerSelectMode,
    // 是否开启连续绘制
    continueDrawing: props.continueDrawing,
    // 是否显示查询区域
    geometryVisible: props.geometryVisible,
    // 绘制样式
    queryDrawStyle: props.queryDrawStyle,
    // 缓冲距离
    bufferDistance: props.bufferDistance,
    // 缓冲单位
    bufferUnit: props.bufferUnit,
    // 当前激活的查询项ID
    activeId: '',
    // 图层类型列表
    layerTypes: [LayerType.ArcGISMapImage, LayerType.IGSMapImage, LayerType.IGSFeature],
    // 子图层类型列表
    sublayerTypes: [SubLayerType.ArcGISMapImageSub, SubLayerType.IGSMapImageSub],
    // 属性表组件是否收起
    attributeTableCollapsed: false
  })

  // 显式声明shallowState的类型
  interface FeatureQueryShallowState {
    queryLayers: any[] | null
    geometry: any
    layersParams: QueryLayerParams[] | null
    queryOtherOptions: QueryOtherOptions | null
  }

  const shallowState: ShallowReactive<FeatureQueryShallowState> = shallowReactive({
    // 查询图层列表
    queryLayers: props.queryLayers,
    // 查询几何
    geometry: props.geometry,
    // 构建查询参数
    layersParams: null,
    // 构建的其他查询选项
    queryOtherOptions: null
  })

  // 缓冲单位选项
  const unitArrayOptions = [
    { label: '像素', value: 'pixel' },
    { label: '厘米', value: 'centimeter' },
    { label: '米', value: 'meter' },
    { label: '千米', value: 'kilometer' }
  ]

  // 前一个绘制要素的id
  let preFeatureId

  const defaultStyle = {
    ...defaultQueryDrawStyle
  }

  const defaultQueryItems = [
    {
      // 查询类型id
      id: 'point',
      // 类型标签，显示在要素查询面板中，鼠标放到图标上显示的提示信息
      label: '点',
      // 图标，显示在要素查询面板中的图标
      icon: '<svg class="icon" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" width="128" height="128"><defs><style/></defs><path d="M511.998 327.419c-101.94 0-184.576 82.642-184.576 184.577s82.642 184.582 184.576 184.582c101.946 0 184.581-82.647 184.581-184.582 0-101.942-82.635-184.577-184.581-184.577z"/></svg>',
      action: () => {
        _startQueryDrawing(addPoint)
      }
    },
    {
      id: 'circle',
      label: '圆',
      icon: '<svg class="icon" viewBox="0 0 1151 1024" xmlns="http://www.w3.org/2000/svg" width="143.875" height="128"><defs><style/></defs><path d="M511.977 1024a511.977 511.977 0 1 1 503.018-607.973h72.957v191.991h-72.957A512.17 512.17 0 0 1 511.977 1024zm511.978-543.976h-95.996v63.997h95.996v-63.997zM863.962 608.018v-63.997l-296.563.064a63.997 63.997 0 1 1 0-64.06h296.563v-63.998h85.692a447.98 447.98 0 1 0 0 191.991h-85.692z"/></svg>',
      action: () => {
        _startQueryDrawing(addCircle)
      }
    },
    {
      id: 'rectangle',
      label: '矩形',
      icon: '<svg class="icon" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" width="128" height="128"><defs><style/></defs><path d="M256 864a96 96 0 1 1-96-96V256a96 96 0 1 1 96-96h512a96 96 0 1 1 96 96v512a96 96 0 1 1-96 96H256zm-24.448-64h560.896a96.64 96.64 0 0 1 7.552-7.552V231.552a96.64 96.64 0 0 1-7.552-7.552H231.552a96.64 96.64 0 0 1-7.552 7.552v560.896c2.624 2.368 5.12 4.928 7.552 7.552z"/></svg>',
      action: () => {
        _startQueryDrawing(addRectangle)
      }
    },
    {
      id: 'polyline',
      label: '线',
      icon: '<svg class="icon" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" width="128" height="128"><defs><style/></defs><path d="M883.2 238.933c-53.333 0-98.133 44.8-98.133 98.134 0 19.2 6.4 36.266 14.933 51.2L680.533 507.733c-14.933-10.666-32-14.933-51.2-14.933-27.733 0-53.333 12.8-70.4 29.867l-87.466-51.2v-8.534c0-53.333-44.8-98.133-98.134-98.133s-96 44.8-96 98.133c0 14.934 4.267 27.734 8.534 40.534L192 608c-14.933-8.533-29.867-12.8-46.933-12.8-53.334 0-98.134 44.8-98.134 98.133s44.8 96 98.134 96 98.133-44.8 98.133-98.133c0-21.333-6.4-40.533-19.2-57.6l87.467-96c17.066 14.933 38.4 23.467 61.866 23.467 36.267 0 66.134-19.2 83.2-49.067l78.934 46.933c-4.267 10.667-6.4 19.2-6.4 29.867 0 53.333 44.8 98.133 98.133 98.133s98.133-44.8 98.133-98.133c0-19.2-6.4-36.267-14.933-51.2l119.467-119.467c14.933 10.667 32 14.934 51.2 14.934 53.333 0 98.133-44.8 98.133-98.134s-42.667-96-96-96z"/></svg>',
      action: () => {
        _startQueryDrawing(addPolyline)
      }
    },
    {
      id: 'polygon',
      label: '多边形',
      icon: '<svg class="icon" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" width="128" height="128"><defs><style/></defs><path d="M429.15 14.897c-45.775 0-82.85 37.076-82.85 82.85v2.61L136.562 232.38a83.223 83.223 0 0 0-38.815-10.357c-45.775 0-82.85 37.076-82.85 82.85 0 30.573 16.652 56.795 41.425 71.21v478.918c-24.773 14.416-41.426 40.597-41.426 71.21 0 45.775 37.076 82.85 82.85 82.85 30.573 0 56.795-16.653 71.21-41.425H689.3c14.416 24.772 40.597 41.425 71.21 41.425 45.775 0 82.85-37.075 82.85-82.85 0-16.487-4.556-32.353-12.966-45.32l101.036-203.19a83.058 83.058 0 0 0 10.357-164.417l-78.957-236.87c13.09-14.747 21.997-33.222 21.997-54.39 0-45.775-37.076-82.851-82.85-82.851-21.21 0-39.644 8.906-54.392 21.997L510.757 80.93a83.348 83.348 0 0 0-81.607-66.033zm54.39 144.989l236.87 77.672c6.338 33.347 32.726 59.694 66.032 66.032L865.4 539.175a82.436 82.436 0 0 0-21.997 55.675c0 17.15 5.344 33.348 14.25 46.604l-102.28 201.948a82.353 82.353 0 0 0-66.032 41.425H169a82.063 82.063 0 0 0-29.826-29.785V376.125c24.772-14.416 41.425-40.596 41.425-71.21v-2.61l209.736-132.022c11.6 6.131 24.731 10.357 38.816 10.357 20.878 0 39.768-7.913 54.39-20.713z"/></svg>',
      action: () => {
        _startQueryDrawing(addPolygon)
      }
    }
  ]

  // 初始化默认的测量功能项
  if (!state.queryItems || state.queryItems.length === 0) {
    state.queryItems = [...defaultQueryItems]
  } else {
    // 如果存在传入的内置ID，则完整填充默认的测量功能项
    state.queryItems = state.queryItems.map(item => {
      const defaultItem = defaultQueryItems.find(defaultItem => defaultItem.id === item.id)
      return defaultItem ? { ...defaultItem, ...item } : item
    })
  }

  // 初始化默认的绘制样式
  if (!state.queryDrawStyle || !Object.keys(state.queryDrawStyle).length) {
    state.queryDrawStyle = { ...defaultStyle }
  }

  // 是否显示缓冲距离设置面板，仅有绘制点和线时，才显示缓冲距离设置面板
  const showBufferConfig = computed(() => {
    return ['point', 'polyline'].includes(state.activeId)
  })

  // 监听外部的查询图层参数变化
  watch(
    () => props.queryLayers,
    () => {
      if (props.queryLayers) {
        shallowState.queryLayers = [...props.queryLayers]
      } else {
        shallowState.queryLayers = null
      }
    }
  )

  watch(
    () => state.attributeTableCollapsed,
    newVal => {
      updateAttributeTableStyle(
        newVal ? defaultQueryAttributeTableCollapsedStyle : defaultQueryAttributeTableExpandedStyle
      )
    }
  )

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
   * 更新激活的查询功能项
   *
   * @param itemId 激活的查询功能项id
   */
  function updateActiveQueryItem(itemId) {
    state.activeId = itemId
  }

  /**
   * 更新几何
   * @param geometry 查询几何
   */
  function updateGeometry(geometry) {
    // 移除之前的查询几何
    _hideQueryGeometry()

    shallowState.geometry = cloneDeep(geometry)

    if (state.geometryVisible) {
      // 如果显示查询区域，则显示更新后的几何
      _showQueryGeometry()
    }
  }

  /**
   *
   * @param geometry Geometry对象或者Geometry.toJSON对象
   */
  function query() {
    const { geometry } = shallowState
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

    queryGeometry && _buildQueryParams(queryGeometry)
  }

  /**
   * 清除绘制
   */
  function clearState() {
    // 重置当前绘制类型
    state.activeId = ''
    // 隐藏并重置绘制区域
    _hideQueryGeometry()
    shallowState.geometry = null
    // 停止绘制
    stopDraw()
    // 删除绘制
    removeAllDraw()
    // 触发清除事件
    emit('clear')
  }

  /**
   * 点击查询
   *
   * @param queryItem 当前激活的查询项
   */
  async function handleQueryClick(queryItem) {
    // 设置当前激活的绘制类型
    state.activeId = queryItem.id
    // 触发查询功能项变化事件
    emit('itemChange', state.activeId, queryItem)
    // 移除绘制内容
    removeAllDraw()
    queryItem.action()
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
   * 设置草图编辑绘制样式
   */
  function _setSketchEditStyle() {
    setSketchStyle(_createSketchStyle())
  }

  /**
   * @description 绘制第一个点的时候触发
   * @param graphicsLayer
   * @param _event
   */
  function _handleFirstPoint(graphicsLayer, _event) {
    if (state.continueDrawing && preFeatureId) {
      // 开启连续绘制，先移除之前绘制的内容,这里一定会在新的geometry返回前先执行
      const preFeature = graphicsLayer.findGraphicById(preFeatureId)
      if (preFeature) {
        graphicsLayer.remove(preFeature)
      }
    }
  }

  /**
   * 开始查询绘制
   * @param draw 绘制对象
   * @param {Boolean} disableDrawWrapper 是否禁用绘制函数，由连续绘制触发，则需要禁用绘制函数
   */
  async function _startQueryDrawing(draw, disableDrawWrapper?: boolean) {
    if (!disableDrawWrapper) {
      // 激活绘制工具进行绘制
      shallowState.geometry = await asyncDrawWrapper(draw)
      preFeatureId = shallowState.geometry.id
    }

    // 不显示查询区域，则移除绘制内容
    if (!state.geometryVisible) {
      // 删除绘制
      removeAllDraw()
    }

    // 构造查询条件
    _buildQueryParams(shallowState.geometry)

    if (state.continueDrawing) {
      if (draw === addPoint) {
        // 绘制点的时候，不会触发SketchEditorEventType.create里event.toolEventInfo.type === SketchEditorToolEventType.vertexAdd里的内容
        // 这里需要单独处理
        shallowState.geometry = await asyncDrawWrapper(draw)
        const graphicsLayer = getGraphicsLayer()
        const preFeature = graphicsLayer.findGraphicById(preFeatureId)
        if (preFeature) {
          graphicsLayer.remove(preFeature)
        }
      } else {
        shallowState.geometry = await asyncDrawWrapper(draw, _handleFirstPoint)
      }
      preFeatureId = shallowState.geometry.id
      // 再次开启量算
      _startQueryDrawing(draw, true)
    } else {
      state.activeId = ''
    }
  }

  /**
   *
   * @param geometry 当前绘制的几何图形对象
   */
  function _buildQueryParams(geometry) {
    let layers
    let queryGeometry

    // 三维视图下，去除geometry对象中的高度
    if (viewState.viewMode === '3D') {
      queryGeometry = shallowState.geometry.clone()
      // 将三维的Geometry对象转换为二维的Geometry对象
      queryGeometry = Geometry.reduceDimension(queryGeometry)
    } else {
      queryGeometry = geometry
    }

    // 首先获取查询的图层参数
    if (!shallowState.queryLayers) {
      if (state.queryLayerSelectMode === 'all') {
        layers = _getAllQueryLayers()
      } else {
        layers = _getSelectedQueryLayers()
      }
    } else {
      layers = cloneDeep(shallowState.queryLayers)
    }

    // 获取当前绘制范围
    const queryRange = _calcGeometryRange(queryGeometry)

    // 筛选出在查询范围内的图层
    shallowState.layersParams = layers.filter(layer => {
      const {
        extent: { xmax, xmin, ymax, ymin }
      } = layer.layer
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
      if (queryRange.geometry.type === GeometryType.point || queryRange.geometry.type === GeometryType.lineString) {
        if (!booleanDisjoint(extentPolygon, queryRange) || booleanContains(extentPolygon, queryRange)) {
          return true
        }
      } else {
        if (
          !booleanDisjoint(extentPolygon, queryRange) ||
          booleanContains(extentPolygon, queryRange) ||
          booleanContains(queryRange, extentPolygon)
        ) {
          return true
        }
      }
    })

    shallowState.queryOtherOptions = {}

    emit('queryParamsChange', {
      queryLayers: shallowState.layersParams,
      geometry: queryGeometry,
      options: shallowState.queryOtherOptions
    })

    state.attributeTableCollapsed = false

    tryOpenAttributeTable()
  }

  /**
   * 获取所有可查询的图层列表
   */
  function _getAllQueryLayers() {
    let layers = layerSelectRef.value.getAllLayers()

    // 调整为QueryLayerParams形式的数组结构
    layers = _structuredQueryLayers(layers)

    return layers
  }

  /**
   * 获取选择的可查询的图层列表
   */
  function _getSelectedQueryLayers() {
    let layers = layerSelectRef.value.getSelectLayers()

    // 调整为QueryLayerParams形式的数组结构
    layers = _structuredQueryLayers(layers)

    return layers
  }

  /**
   * 结构化图层列表，形成QueryLayerParams形式的数组结构
   * @param layers 待查询的图层列表
   */
  function _structuredQueryLayers(layers) {
    let queryGeometry
    const firstLevelLayers = []

    // 三维视图下，去除geometry对象中的高度
    if (viewState.viewMode === '3D') {
      queryGeometry = shallowState.geometry.clone()
      // 将三维的Geometry对象转换为二维的Geometry对象
      queryGeometry = Geometry.reduceDimension(queryGeometry)
    } else {
      queryGeometry = shallowState.geometry
    }

    // 遍历后取出真正的layer
    layers.forEach(layer => {
      if (isSublayer(layer, zondy)) {
        if (!firstLevelLayers.find(firstLevelLayer => firstLevelLayer.id === layer.layer.id)) {
          firstLevelLayers.push(layer.layer)
        }
      } else {
        if (!firstLevelLayers.find(firstLevelLayer => firstLevelLayer.id === layer.id)) {
          firstLevelLayers.push(layer)
        }
      }
    })

    return firstLevelLayers.map(firstLevelLayer => {
      const distance = _calcBufferDistance(queryGeometry, firstLevelLayer)
      const sublayers = layers.filter(layer => {
        // 组图层需要从sublayers中过滤掉 originLayerType类型:"Group"/"SFeature"
        if (isSublayer(layer, zondy) && layer.originLayerType !== 'Group' && layer.layer.id === firstLevelLayer.id) {
          return true
        }

        return false
      })

      const layerParams: QueryLayerParams = { layer: firstLevelLayer, geometry: queryGeometry, distance }

      if (sublayers.length > 0) {
        layerParams.sublayers = sublayers.map(sublayer => {
          return { layer: sublayer, geometry: queryGeometry, distance } as QueryLayerParams
        })
      }

      return layerParams
    })
  }

  /**
   * 计算当前绘制的几何图形对象范围
   * @param geometry 当前绘制的几何图形对象
   * @returns 当前绘制的几何图形对象范围
   */
  function _calcGeometryRange(geometry) {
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
      default:
        break
    }

    return range
  }

  /**
   * 计算缓冲距离
   *
   * @param geometry 当前绘制的几何图形对象
   * @param layer 计算缓冲距离的图层
   * @returns 缓冲距离
   */
  function _calcBufferDistance(geometry, layer) {
    const { bufferDistance, bufferUnit } = state

    // 默认缓冲距离，单位和图层的坐标系挂钩
    let calcDistance = 0.0001

    if (layer && layer.spatialReference && layer.spatialReference.isWGS84) {
      // 设置一度代表多少米，纬度不同，数值也不同，此处取武汉附近的纬度
      const metersPerDegree = 103133.845
      // 是否手动输入
      switch (bufferUnit) {
        case 'pixel':
        default:
          // 根据分辨率计算缓冲距离
          calcDistance = _calcBufferDistanceByResolution(geometry, metersPerDegree, bufferDistance)
          break
        case 'kilometer':
          // 将千米转为米，之后计算缓冲距离
          calcDistance = (bufferDistance * 1000) / metersPerDegree
          break
        case 'meter':
          calcDistance = bufferDistance / metersPerDegree
          break
        case 'centimeter':
          // 将厘米转为米，之后计算缓冲距离
          calcDistance = bufferDistance / 100 / metersPerDegree
          break
      }
    }

    return calcDistance
  }

  /**
   * 根据分辨率计算缓冲距离
   * @param geometry 当前绘制的几何图形对象
   * @param metersPerDegree 每度多少米
   * @param bufferDistance 缓冲距离
   * @returns 缓冲距离
   */
  function _calcBufferDistanceByResolution(geometry, metersPerDegree, bufferDistance) {
    const geometryInfo = geometry.toJSON()
    // 设置默认缓冲距离，单位和图层的坐标系挂钩
    let calcDistance = 0.0001

    // 如果没有metersPerDegree，则直接返回
    if (!metersPerDegree) {
      return calcDistance
    }

    const coordinate = []
    switch (geometryInfo.type) {
      case GeometryType.point:
        coordinate.push(geometryInfo.coordinates[0])
        coordinate.push(geometryInfo.coordinates[1])
        break
      case GeometryType.circle:
        coordinate.push(geometryInfo.center[0])
        coordinate.push(geometryInfo.center[1])
        break
      case GeometryType.extent:
        coordinate.push((geometryInfo.xmin + geometryInfo.xmax) / 2)
        coordinate.push((geometryInfo.ymin + geometryInfo.ymax) / 2)
        break
      case GeometryType.lineString:
        coordinate.push(geometryInfo.coordinates[0][0])
        coordinate.push(geometryInfo.coordinates[0][1])
        break
      case GeometryType.polygon:
        coordinate.push(geometryInfo.coordinates[0][0][0])
        coordinate.push(geometryInfo.coordinates[0][0][1])
        break
    }

    // 在二三维上的处理，根据分辨率计算缓冲距离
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
      calcDistance = ((resolutionX + resolutionY) / 2) * bufferDistance
    } else {
      const zoomAndResolution = _getZoomAndResolutionOnCesium({
        lng: coordinate[0],
        lat: coordinate[1]
      })
      if (zoomAndResolution) {
        calcDistance = (zoomAndResolution.resolution * bufferDistance) / metersPerDegree
      }
    }

    return calcDistance
  }

  /**
   * Cesium获取指定点的显示级别和分辨率
   * @param lnglat 经纬度坐标
   * @returns 当前显示级别和分辨率
   */
  function _getZoomAndResolutionOnCesium(lnglat) {
    const Cesium = viewState.engineContext.cesium.Cesium
    const viewer = viewState.engineContext.cesium.viewer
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

  /**
   * 显示查询的几何区域
   */
  function _showQueryGeometry() {
    const { geometry } = shallowState
    const sketchStyle = _createSketchStyle()
    let symbol

    if (geometry) {
      switch (geometry.type) {
        case GeometryType.point:
          symbol = sketchStyle.vertexStyle
          break
        case GeometryType.circle:
          symbol = sketchStyle.fillStyle
          break
        case GeometryType.extent:
          symbol = sketchStyle.fillStyle
          break
        case GeometryType.lineString:
          symbol = sketchStyle.lineStyle
          break
        case GeometryType.polygon:
          symbol = sketchStyle.fillStyle
          break
      }
    }

    if (symbol) {
      // 添加
      getGraphicsLayer().add(
        new Feature({
          // 几何
          geometry,
          // 样式
          symbol
        })
      )
    }
  }

  /**
   * 隐藏查询的几何区域
   */
  function _hideQueryGeometry() {
    const { geometry } = shallowState

    if (geometry) {
      removeAllDraw()
    }
  }

  function _createSketchStyle() {
    const { queryDrawStyle } = state

    return new SketchStyle({
      vertexStyle: new SimpleMarkerSymbol({
        color: new Color.fromColor(queryDrawStyle.pointColor),
        size: queryDrawStyle.pointSize
      }),
      lineStyle: new SimpleLineSymbol({
        color: new Color.fromColor(queryDrawStyle.lineColor),
        width: queryDrawStyle.lineWidth,
        style: queryDrawStyle.lineStyle
      }),
      fillStyle: new SimpleFillSymbol({
        color: new Color.fromColor(queryDrawStyle.fillColor),
        outline: new SimpleLineSymbol({
          color: new Color.fromColor(queryDrawStyle.lineColor),
          width: state.queryDrawStyle.lineWidth,
          style: state.queryDrawStyle.lineStyle
        })
      })
    })
  }

  return {
    ...toRefs(state),
    ...(toRefs(shallowState) as ToRefs<FeatureQueryShallowState>),
    queryResult,
    attributeTableContainerElement,
    // 下面是普通数据
    unitArrayOptions,
    // 下面是计算属性
    showBufferConfig,
    // 下面是方法
    getAttributeTableMaxHeight,
    destroyAttributeTable,
    updateActiveQueryItem,
    updateGeometry,
    query,
    clearState,
    handleQueryClick
  }
}
