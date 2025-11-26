import { getCurrentInstance, onMounted, onUnmounted, reactive, toRefs, watch } from 'vue'
import type { SetupContext } from 'vue'
import type { PickProps, PickEmits } from './types'
import { useView, useQueryResult, useElement } from '@mapgis/webclient-vue3-common-hooks'
import type { MapPopup } from '@mapgis/webclient-vue3-common-utils'
import { uuid } from '@mapgis/webclient-vue3-ui-utils'
import {
  findLayerByIdAsync,
  createGroupLayerService,
  createLayerService,
  createMapPopup,
  isScene
} from '@mapgis/webclient-vue3-common-utils'
import { polygon, point } from '@turf/helpers'
import booleanDisjoint from '@turf/boolean-disjoint'
import booleanContains from '@turf/boolean-contains'
import { bboxPolygon } from '@turf/turf'
import { defaultQueryShowStyle } from '../feature-query/types'
import PickPopup from './pick-popup.vue'

export const usePick = (props: PickProps, emit: SetupContext<PickEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'props' and 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const componentInstance = getCurrentInstance()

  const { viewState, zondy, map } = useView()

  const { createMapElement, destroyMapElement } = useElement()

  const { Cesium, sceneView } = viewState.engineContext.cesium

  const {
    queryResult,
    attributeTableContainerElement,
    tryOpenAttributeTable,
    getAttributeTableMaxHeight,
    destroyAttributeTable
  } = useQueryResult(props)

  const { Feature, FeatureSet } = zondy

  const { LayerType, SubLayerType, ViewEventType, MapEventType, GeometryType } = zondy.enum

  const { Geometry } = zondy.geometry

  const state = reactive({
    // 是否开启拾取
    enablePick: props.enablePick,
    // 是否开启拾取高亮效果
    showPickHighlight: props.showPickHighlight,
    // 是否开启拾取气泡框
    showPickPopup: props.showPickPopup,
    // 拾取显示样式
    pickShowStyle: null,
    // 拾取要素树结构展示数据
    featureTreeData: [],
    // 当前显示的要素列表
    currentShowFeatures: null,
    // 构建多图层查询参数
    layersParams: null
  })

  // 弹窗，用于展示查询结果属性
  let popup: MapPopup

  // 进行拾取的图层列表
  let enablePickLayers = []

  // 图层服务缓存对象
  const layerServiceCache = {}

  // graphicsLayer对象，用于高亮二维要素
  let graphicsLayer

  // 二维图层前一个高亮的要素
  let prevFeature

  // 三维图层前一个高亮要素的图层
  let prevLayer

  // 拾取展示loading状态元素的ClassName
  const loadingElementClassName = 'mapgis-pick--pick-loading'

  // 拾取展示loading状态元素
  let loadingElement

  // 默认支持的图层类型
  const defaultLayerTypes = [
    LayerType.IGSImage,
    LayerType.IGSMapImage,
    LayerType.IGSFeature,
    LayerType.ArcGISMapImage,
    LayerType.M3DModelCache,
    LayerType.IGSScene,
    LayerType.cesium3DTilesModelCache
  ]

  // 初始化默认的拾取结果显示样式
  if (!props.pickShowStyle || !Object.keys(props.pickShowStyle).length) {
    state.pickShowStyle = { ...defaultQueryShowStyle }
  } else {
    // 合并默认的样式
    state.pickShowStyle = { ...defaultQueryShowStyle, ...props.pickShowStyle }
  }

  // 注册图层加载完毕事件，同步拾取图层列表
  map.on(MapEventType.layerLoaded, () => {
    _emitPickLayers()
  })

  // 监听是否开启拾取
  watch(
    () => props.enablePick,
    val => {
      state.enablePick = val
      _pickStatusChange()
    }
  )

  // 监听开启拾取的图层列表
  watch(
    () => props.enablePickLayers,
    () => {
      if (props.enablePickLayers && props.enablePickLayers.length) {
        enablePickLayers = props.enablePickLayers
      } else {
        enablePickLayers = []
      }
    }
  )

  watch(
    () => props.enbalePickLayerIds,
    () => {
      // 如果传入开启拾取的图层列表，则不处理
      if (props.enablePickLayers && !props.enablePickLayers.length) {
        // 未传入开启拾取的图层列表，则根据enbalePickLayerIds的值进行图层获取
        enablePickLayers = []
        _findLayerByIds(props.enbalePickLayerIds)
      }
    }
  )

  // 监听是否开启拾取高亮
  watch(
    () => props.showPickHighlight,
    () => {
      state.showPickHighlight = props.showPickHighlight
    }
  )

  // 监听是否开启拾取气泡框
  watch(
    () => props.showPickPopup,
    () => {
      state.showPickPopup = props.showPickPopup
    }
  )

  onMounted(() => {
    _init()
  })

  onUnmounted(() => {
    clearState()
  })

  /**
   * 清除查询状态和查询结果
   */
  function clearState() {
    // 关闭气泡框
    _closePopup()
    // 关闭属性表
    destroyAttributeTable()
    // 关闭点击事件
    _removeMouseClickEventListener()
    // 移除graphicLayer
    _destroyGraphicLayer()
    // 移除loading状态元素
    destroyMapElement(loadingElementClassName)
  }

  /**
   * 拾取开启/关闭变化事件
   */
  function handlePickChangeClick() {
    state.enablePick = !state.enablePick
    _pickStatusChange()
  }

  /**
   * 拾取状态变化事件
   */
  function _pickStatusChange() {
    clearState()
    _closePopup()
    if (state.enablePick) {
      // 开启点击事件的监听
      _addMouseClickEventListener()
    }
  }

  /**
   * 初始化
   */
  function _init() {
    if (props.enablePickLayers && props.enablePickLayers.length) {
      enablePickLayers = props.enablePickLayers
      _createLayerServiceCache(enablePickLayers)
    } else {
      _findLayerByIds(props.enbalePickLayerIds)
    }

    if (state.enablePick) {
      // 开启点击事件的监听
      _addMouseClickEventListener()
    }

    // 传出能够进行拾取的图层
    _emitPickLayers()
  }

  /**
   * 根据图层id列表查找图层列表
   * @param layerIds 图层id列表
   */
  function _findLayerByIds(layerIds) {
    layerIds.forEach(item => {
      // 此处只查找图层对象，子图层对象使用layer.findSublayerById进行查找即可
      findLayerByIdAsync({
        layerId: item.layerId,
        sublayerId: undefined,
        map,
        callback: layer => {
          if (layer) {
            if (item.sublayerIds && item.sublayerIds.length) {
              item.sublayerIds.forEach(sublayerId => {
                const sublayer = layer.findSublayerById(sublayerId)
                enablePickLayers.push(sublayer)
              })
              _createLayerServiceCache(layer, item.sublayerIds)
            } else {
              enablePickLayers.push(layer)
              _createLayerServiceCache(layer)
            }
          }
        }
      })
    })
  }

  /**
   * 添加鼠标点击事件
   */
  function _addMouseClickEventListener() {
    viewState.view.on(ViewEventType.click, handleMouseClickEvent)
  }

  /**
   * 鼠标点击事件处理方法
   * @param event 点击事件返回对象
   */
  async function handleMouseClickEvent(event) {
    // 显示loading状态
    _showLoadingStatus(event.x, event.y)
    setTimeout(async () => {
      await _handleMouseClickEvent(event)
      // 隐藏loading状态
      _hiddenLoadingStatus()
    }, 10)
  }

  /**
   * 鼠标点击事件处理方法
   * @param event 点击事件返回对象
   */
  async function _handleMouseClickEvent(event) {
    // 移除高亮
    if (prevFeature) {
      graphicsLayer.remove(prevFeature)
    }
    if (!event) {
      return
    }

    const result = viewState.view.hitTest({
      x: event.x,
      y: event.y
    })

    // 查找需要进行要素查询的图层，地图文档是关联查询的服务这种情况下，此处也是处理的图层对象
    const queryLayers = enablePickLayers.filter(layer => {
      // arcgis和Igs地图文档图层考虑单独传入子图层的情况
      if (
        ([SubLayerType.ArcGISMapImageSub, SubLayerType.IGSMapImageSub].includes(layer.type) &&
          !['Group', 'Group Layer'].includes(layer.originLayerType)) ||
        [LayerType.ArcGISMapImage, LayerType.IGSMapImage, LayerType.IGSImage].includes(layer.type)
      ) {
        return true
      }
    })

    // 若要素图层是关联查询的这种情况下，通过hitTest无法拾取到要素，需要通过要素查询接口查询
    const queryFeatureLayers = enablePickLayers.filter(layer => {
      // 地图上不存在但传入的拾取图层中存在该图层对象的情况下为要素服务的关联查询
      const layeriInMap = map.findLayerById(layer.id)
      return !layeriInMap
    })

    // 合并需要查询的图层
    queryLayers.push(...queryFeatureLayers)

    // 获取拾取点的geometry对象
    let queryGeometry
    if (viewState.viewMode === '3D') {
      queryGeometry = Geometry.reduceDimension(event.mapPoint)
    } else {
      queryGeometry = event.mapPoint
    }

    // 获取geometry对象的范围
    const geometryRange = _calcGeometryRange(queryGeometry)

    // 获取拾取点在图层范围内的图层进行查询
    const queryFeaturesLayers = queryLayers.filter(layer => {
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

      if (!booleanDisjoint(extentPolygon, geometryRange) || booleanContains(extentPolygon, geometryRange)) {
        return true
      }
    })

    // 图层对象
    const queryLayer = queryFeaturesLayers.filter(layer =>
      [LayerType.ArcGISMapImage, LayerType.IGSMapImage, LayerType.IGSImage, LayerType.IGSFeature].includes(layer.type)
    )
    const layerServiceCacheId = queryLayer.map(layer => layer.id)
    _createLayerServiceCache(queryLayer)

    // 子图层对象
    const querySubLayers = queryFeaturesLayers.filter(
      layer =>
        [SubLayerType.ArcGISMapImageSub, SubLayerType.IGSMapImageSub].includes(layer.type) &&
        !['Group', 'Group Layer'].includes(layer.originLayerType)
    )
    const sublayerServiceCacheId = _createSublayerServiceCache(querySubLayers)

    // 获取图层服务缓存中记录的id
    const queryServiceCacheId = [...layerServiceCacheId, ...sublayerServiceCacheId]

    // 根据id查找到对于的图层服务信息
    const queryResult = {}
    for (const id of queryServiceCacheId) {
      try {
        const { layerService, layerQueryMethodName, updateLayerQueryOptions } = layerServiceCache[id]

        let queryData = await layerService[layerQueryMethodName](
          updateLayerQueryOptions({ geometry: queryGeometry, layer: layerService.layer })
        )
        if (queryData instanceof Array) {
          // ArcGIS地图服务查询结果没有featureSet结构，需要将查询结果中相同图层的要素进行合并
          if (layerService.layer.type === LayerType.ArcGISMapImage) {
            queryData = _mergeArcGISMapImageQueryResult(queryData)
          }
          queryResult[id] = queryData.map(item => {
            // 将子图层的layer对象带上
            if ([LayerType.IGSMapImage, LayerType.ArcGISMapImage].includes(layerService.layer.type)) {
              item.layer = layerService.layer.findSublayerById(item.id)
              return item
            } else if (layerService.layer.type === LayerType.IGSFeature) {
              // 构建graphic对象，由于关联的要素服务也会进行查询，直接获取layer对象即可
              const displayOption = {
                graphic: item,
                layer: layerService.layer
              }
              return displayOption
            }
          })
        } else {
          // 影像图层查询到的结果是对象
          const imageCoordinates = {
            x: event.x,
            y: event.y
          }
          const graphicCoordinates = {
            x: queryGeometry.coordinates[0],
            y: queryGeometry.coordinates[1]
          }
          // 影像图层无graphic对象，通过有无graphic对象展示普通拾取气泡框和影像图层气泡框
          const displayOption = {
            attributes: { imageCoordinates, graphicCoordinates, ...queryData },
            layer: layerService.layer
          }
          queryResult[id] = [displayOption]
        }
      } catch (error) {
        console.error(error)
      }
    }

    if (result) {
      result.forEach(item => {
        const { layer } = item
        if (!queryResult[layer.id]) {
          queryResult[layer.id] = [item]
        } else {
          queryResult[layer.id].push(item)
        }
      })
    }

    // 组装树结构数据
    _generateFeatureTreeData(queryResult)

    // 显示第一个要素
    _showFristFeaturePopup(event.mapPoint.coordinates)

    // 传出拾取结果
    emit('pickInfo', { displayOptions: state.currentShowFeatures, displayOptionsTree: state.featureTreeData })
  }

  /**
   * 将查询结果进行合并
   * @param queryData 查询结果
   * @returns 合并后的查询结果
   */
  function _mergeArcGISMapImageQueryResult(queryData) {
    // 组装成featureSet结构
    const result = []
    const layerGroups = {}
    queryData.forEach(item => {
      const layerId = String(item.layerId)
      if (!layerGroups[layerId]) {
        layerGroups[layerId] = []
      }
      layerGroups[layerId].push(item.feature)
    })

    Object.keys(layerGroups).forEach(layerId => {
      const featureSet = new FeatureSet({ features: layerGroups[layerId].reverse() })
      result.push({ id: String(layerId), featureSet })
    })

    return result
  }

  /**
   * 显示loading状态
   * @param x x坐标
   * @param y y坐标
   */
  function _showLoadingStatus(x, y) {
    // 如果没有展示loading状态的div，则创建一个
    if (!loadingElement) {
      loadingElement = createMapElement(
        'div',
        loadingElementClassName,
        'position: absolute; left: 0; top: 0;padding: 8px'
      )
    }

    // 显示loading状态
    loadingElement.style.display = 'block'
    loadingElement.style.left = x - 8 + 'px'
    loadingElement.style.top = y - 8 + 'px'
    loadingElement.style.animationPlayState = 'running'
  }

  /**
   * 隐藏loading状态
   */
  function _hiddenLoadingStatus() {
    if (loadingElement) {
      loadingElement.style.display = 'none'
      loadingElement.style.animationPlayState = 'paused'
    }
  }

  /**
   * 移除鼠标点击事件
   */
  function _removeMouseClickEventListener() {
    // 关闭点击事件
    viewState.view.off(ViewEventType.click, handleMouseClickEvent)
  }

  /**
   * 传出能够进行拾取的图层
   */
  function _emitPickLayers() {
    const pickLayers = map.layers.items.filter(layer => defaultLayerTypes.includes(layer.type))
    // 如果没有传入拾取图层则使用地图视图上能够进行拾取的图层
    if (!props.enablePickLayers.length && !props.enbalePickLayerIds.length) {
      enablePickLayers = pickLayers
    }
    emit('pickLayers', pickLayers)
  }

  /**
   * 创建图层服务缓存
   * @param layer 图层对象
   */
  function _createLayerServiceCache(layer, sublayerIds = []) {
    if (layer instanceof Array) {
      // 获取layer中的IGS影像图层、IGS地图服务和ArcGIS地图服务及其子图层
      const layers = layer.filter(item =>
        [LayerType.ArcGISMapImage, LayerType.IGSMapImage, LayerType.IGSImage].includes(item.type)
      )

      // 获取不存在于map中的要素图层(关联查询的要素图层)
      const featureLayers = layer.filter(item => {
        const layerInMap = map.findLayerById(item.id)
        return !layerInMap
      })

      layers.push(...featureLayers)

      const sublayers = layer.filter(
        item =>
          [SubLayerType.ArcGISMapImageSub, SubLayerType.IGSMapImageSub].includes(item.type) &&
          !['Group', 'Group Layer'].includes(item.originLayerType)
      )

      // 不涉及子图层直接创建缓存
      layers.forEach(item => {
        // 获取子图层, IGS影像图层无allSublayers属性
        const sublayers = item.allSublayers
          ? item.allSublayers.items.filter(item => !['Group', 'Group Layer'].includes(item.originLayerType))
          : []
        _createLayerServiceCache(
          item,
          sublayers.map(item => item.id)
        )
      })

      // 涉及到子图层先进行合并再创建缓存
      _createSublayerServiceCache(sublayers)
    } else {
      // 不存在则创建图层的查询服务
      if (!layerServiceCache[layer.id]) {
        _createLayerService(layer, sublayerIds)
      } else {
        _updateLayerService(layer, sublayerIds)
      }
    }
  }

  /**
   * 根据子图层对象创建图层服务缓存
   * @param sublayers 子图层对象
   */
  function _createSublayerServiceCache(sublayers) {
    const tempObj = {}
    sublayers.forEach(item => {
      const parentLayerId = item.layer.id
      if (!tempObj[parentLayerId]) {
        tempObj[parentLayerId] = { layer: item.layer, sublayerIds: [item.id] }
      } else {
        tempObj[parentLayerId].sublayerIds.push(item.id)
      }
    })

    Object.keys(tempObj).forEach(item => {
      const record = tempObj[item]
      _createLayerServiceCache(record.layer, record.sublayerIds)
    })

    return Object.keys(tempObj)
  }

  /**
   * 创建图层的layerService对象
   * @param layer 图层对象
   * @param sublayerIds 子图层id数组
   */
  function _createLayerService(layer, sublayerIds) {
    const layerType = layer.type
    let layerService
    let layerQueryMethodName
    let layerQueryOptions
    let layerServiceRecord
    switch (layerType) {
      case LayerType.IGSMapImage:
      case LayerType.ArcGISMapImage:
        layerService = createGroupLayerService(layer)

        layerQueryMethodName = 'queryFeaturesInLayers'
        const layerDefs = [...new Set(sublayerIds)].map(id => {
          return { layerId: id }
        })

        layerQueryOptions = {
          layerDefs: layerDefs.length ? layerDefs : null,
          geometry: null,
          distance: undefined
        }

        if (layerType === LayerType.ArcGISMapImage) {
          // 获取ArcGIS地图服务查询的imageDisplay参数
          layerQueryOptions.imageDisplay = `${viewState.view.width},${viewState.view.height},96`
        }

        layerServiceRecord = {
          layerService,
          layerQueryMethodName,
          layerQueryOptions,
          updateLayerQueryOptions: ({ geometry, layer }) => {
            layerQueryOptions.geometry = geometry

            if (layer.type === LayerType.ArcGISMapImage) {
              // 获取ArcGIS地图服务查询的imageDisplay参数
              layerQueryOptions.imageDisplay = `${viewState.view.width},${viewState.view.height},96`
              layerQueryOptions.distance = _calcPixelDistance(geometry, layer)
            } else {
              layerQueryOptions.distance = _calcBufferDistance(geometry, layer)
            }
            return layerQueryOptions
          }
        }
        break
      case LayerType.IGSFeature:
        layerService = createLayerService(layer)

        layerQueryMethodName = 'queryFeatures'

        layerQueryOptions = { geometry: null, distance: undefined }

        layerServiceRecord = {
          layerService,
          layerQueryMethodName,
          layerQueryOptions,
          updateLayerQueryOptions: ({ geometry, layer }) => {
            layerQueryOptions.geometry = geometry
            layerQueryOptions.distance = _calcBufferDistance(geometry, layer)
            return layerQueryOptions
          }
        }
        break
      case LayerType.IGSImage:
        layerService = createLayerService(layer)

        layerQueryMethodName = 'getRasterValue'

        layerQueryOptions = {
          x: 0,
          y: 0
        }

        layerServiceRecord = {
          layerService,
          layerQueryMethodName,
          layerQueryOptions,
          updateLayerQueryOptions: ({ geometry }) => {
            const { coordinates } = geometry
            layerQueryOptions.x = coordinates[0]
            layerQueryOptions.y = coordinates[1]
            return layerQueryOptions
          }
        }
        break
      default:
        break
    }
    // 记录在layerServiceCache缓存中
    layerServiceCache[layer.id] = layerServiceRecord
  }

  /**
   * 更新图层的layerService对象
   * @param layer 图层对象
   * @param sublayerIds 子图层id数组
   */
  function _updateLayerService(layer, sublayerIds) {
    const layerType = layer.type
    switch (layerType) {
      case LayerType.IGSMapImage:
      case LayerType.ArcGISMapImage:
        // 如果存在则更新layerQueryOptions中的layerDefs属性
        const { layerQueryOptions } = layerServiceCache[layer.id]
        // 如果sublayerIds中有新增的子图层id，在layerDefs中添加
        const updateLayerIds = layerQueryOptions.layerDefs
          ? sublayerIds.filter(item => !layerQueryOptions.layerDefs.find(layerDef => layerDef.layerId === item))
          : sublayerIds
        if (updateLayerIds.length) {
          if (layerQueryOptions.layerDefs) {
            layerQueryOptions.layerDefs.push(
              ...updateLayerIds.map(item => {
                return { layerId: item }
              })
            )
          } else {
            layerQueryOptions.layerDefs = updateLayerIds.map(item => {
              return { layerId: item }
            })
          }
        }
        break
      case LayerType.IGSFeature:
      case LayerType.IGSImage:
        break
      default:
        break
    }
  }

  /**
   * 计算缓冲距离(返回像素值)
   *
   * @param geometry 当前绘制的几何图形对象
   * @param layer 计算缓冲距离的图层
   * @returns 缓冲距离(像素)
   */
  function _calcPixelDistance(geometry, layer) {
    const { bufferDistance, bufferUnit } = props
    // 默认缓冲距离(像素)
    let calcDistance = bufferDistance || 1

    if (layer && layer.spatialReference && layer.spatialReference.isWGS84) {
      // 设置一度代表多少米，纬度不同，数值也不同，此处取武汉附近的纬度
      const metersPerDegree = 103133.845

      // 根据不同单位将距离转换为像素
      switch (bufferUnit) {
        case 'kilometer':
          // 将千米转为米，再计算像素
          calcDistance = _convertMeterToPixel((bufferDistance * 1000) / metersPerDegree, geometry)
          break
        case 'meter':
          calcDistance = _convertMeterToPixel(bufferDistance / metersPerDegree, geometry)
          break
        case 'centimeter':
          // 将厘米转为米，再计算像素
          calcDistance = _convertMeterToPixel(bufferDistance / 100 / metersPerDegree, geometry)
          break
        case 'pixel':
        default:
          // 已经是像素单位，直接使用
          calcDistance = bufferDistance
          break
      }
    }

    return calcDistance
  }

  /**
   * 将经纬度距离转换为像素距离
   * @param degreeDistance 度数距离
   * @param geometry 几何对象
   * @returns 像素距离
   */
  function _convertMeterToPixel(degreeDistance, geometry) {
    // 实现从度数到像素的转换逻辑
    // 这里需要根据当前视图的分辨率来计算
    const geometryInfo = geometry.toJSON()
    const coordinate = []

    switch (geometryInfo.type) {
      case GeometryType.point:
        coordinate.push(geometryInfo.coordinates[0])
        coordinate.push(geometryInfo.coordinates[1])
        break
      // 其他类型的几何对象处理...
    }

    let resolution = 1 // 默认分辨率

    if (viewState.viewMode === '2D') {
      // 在2D模式下获取分辨率
      const map = viewState.view.getInnerView()
      const center = { lng: coordinate[0], lat: coordinate[1] }
      const pixel = map.project(center)
      const pixelRight = [pixel.x + 1, pixel.y]
      const coordRight = map.unproject(pixelRight)
      resolution = Math.abs(coordRight.lng - center.lng)
    } else {
      // 在3D模式下获取分辨率
      const zoomAndResolution = _getZoomAndResolutionOnCesium({
        lng: coordinate[0],
        lat: coordinate[1]
      })
      if (zoomAndResolution && zoomAndResolution.resolution) {
        resolution = zoomAndResolution.resolution / 103133.845 // 转换为度数分辨率
      }
    }

    return degreeDistance / resolution
  }

  /**
   * 计算缓冲距离
   *
   * @param geometry 当前绘制的几何图形对象
   * @param layer 计算缓冲距离的图层
   * @returns 缓冲距离
   */
  function _calcBufferDistance(geometry, layer) {
    const { bufferDistance, bufferUnit } = props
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
   * 计算当前绘制的几何图形对象范围
   * @param geometry 当前绘制的几何图形对象
   * @returns 当前绘制的几何图形对象范围
   */
  function _calcGeometryRange(geometry) {
    const geometryInfo = geometry.toJSON()

    let range
    // 拾取只用计算点对象的范围
    if (geometryInfo.type === GeometryType.point) {
      range = point([geometryInfo.coordinates[0], geometryInfo.coordinates[1]])
    }

    return range
  }

  /**
   * 组装树结构要素数据
   * @param queryResult 组装树结构数据
   */
  function _generateFeatureTreeData(queryResult) {
    // 获取图层id
    const layerIds = Object.keys(queryResult)
    state.featureTreeData = []
    if (layerIds && layerIds.length) {
      // 将图层id按照当前视图上图层加载的先后顺序排列
      let sortId = []
      // 根据enablePickLayers中的顺序排序
      enablePickLayers.forEach(layer => {
        if (layerIds.includes(layer.id)) {
          sortId.push(layer.id)
        }
      })
      // 由于后加载的图层在上面，会先显示，将排序反过来
      sortId = sortId.reverse()

      // 组装树结构
      sortId.forEach(layerId => {
        const layer = enablePickLayers.find(layer => layer.id === layerId)
        _buildTreeData(layer, queryResult[layerId])
      })
    }
  }

  /**
   * 生成树形结构的要素树
   * @param layer 图层对象
   * @param leafData 要素信息
   */
  function _buildTreeData(layer, leafData) {
    const treeData = _traverseTree(layer, leafData)

    state.featureTreeData.push(treeData)
  }

  /**
   * 递归将layer对象转换为树形结构
   * @param layer 图层对象
   * @param leafData 要素信息
   * @param parentId 父图层对象id
   * @returns 树形结构的要素树
   */
  function _traverseTree(layer, leafData, parentId = '') {
    if ((layer.sublayers?.items && layer.sublayers.items?.length) || isScene(layer.type)) {
      if (!layer.layer) {
        const children = isScene(layer.type) ? layer.activeScene?.sublayers?.items : layer.sublayers.items
        return {
          id: layer.id,
          key: layer.id,
          title: layer.title,
          children: children
            .map(sublayer => {
              const sublayerChildren = {
                id: `${layer.id}-${sublayer.id}`,
                key: `${layer.id}-${sublayer.id}`,
                title: sublayer.title,
                children: _traverseTree(sublayer, leafData, layer.id)
              }
              return sublayerChildren
            })
            .filter(sublayer => sublayer.children && sublayer.children.length)
            .reverse()
        }
      } else {
        return layer.sublayers.items
          .map(sublayer => {
            const sublayerChildren = {
              id: `${parentId}-${sublayer.id}`,
              key: `${parentId}-${sublayer.id}`,
              title: sublayer.title,
              children: _traverseTree(sublayer, leafData, parentId)
            }
            return sublayerChildren
          })
          .filter(sublayer => sublayer.children && sublayer.children.length)
          .reverse()
      }
    } else {
      let children = []

      // 地图文档处理逻辑
      const currentLeafData = leafData.find(item => item.layer.id === layer.id)

      if (currentLeafData) {
        let features
        if ([SubLayerType.IGSMapImageSub, SubLayerType.ArcGISMapImageSub].includes(layer.type)) {
          features = currentLeafData.featureSet.features
        }
        if (features && features.length) {
          children = features
            .map(item => {
              // IGS地图文档使用fid ArcGIS地图文档使用objectid
              const featureId =
                item.attributes.FID || item.attributes.fid || item.attributes.OBJECTID || item.attributes.objectid
              const newFeature = {
                id: item.id,
                key: item.id,
                title: `要素id: ${featureId}`,
                graphic: item,
                layer: currentLeafData.layer,
                isLeaf: true,
                showAttributeTable: true,
                showZoomIn: true
              }

              return newFeature
            })
            .reverse()
        }
      }

      // 场景服务子图层-IGSSceneSubM3DCache处理逻辑
      if (layer.type === SubLayerType.IGSSceneSubM3DCache) {
        // 根据sublayerId查找属于当前子图层的要素
        const currentSublayerFeatures = leafData.filter(item => item.sublayer?.id === layer.id)
        if (currentSublayerFeatures && currentSublayerFeatures.length) {
          children = currentSublayerFeatures
            .map(item => {
              const { graphic, sublayer } = item
              let featureId
              if (graphic.attributes.OID !== undefined) {
                featureId = graphic.attributes.OID
              } else if (graphic.attributes.TID !== undefined) {
                featureId = graphic.attributes.TID
              }
              const feature = {
                id: graphic.id,
                key: graphic.id,
                title: `要素id: ${featureId}`,
                graphic,
                layer: sublayer,
                isLeaf: true,
                showAttributeTable: false,
                showZoomIn: false
              }

              return feature
            })
            .reverse()
        }
      }

      if (!layer.layer) {
        // 要素服务使用FID，模型图层使用OID和TID
        const getFeatureId = options => {
          const { attributes } = options.graphic
          let featureId
          if (attributes.FID !== undefined) {
            featureId = attributes.FID
          } else if (attributes.OID !== undefined) {
            featureId = attributes.OID
          } else if (attributes.TID !== undefined) {
            featureId = attributes.TID
          }
          return featureId
        }

        // 是否展示属性表按钮
        const isShowAttributeTableAndZoomIn = options => {
          const { layer } = options
          if ([LayerType.M3DModelCache, LayerType.cesium3DTilesModelCache, LayerType.IGSImage].includes(layer.type)) {
            return false
          }
          return true
        }

        // 获取节点title
        const getNodeTitle = options => {
          const { layer, attributes } = options
          if (LayerType.IGSImage === layer.type) {
            const { row, column } = attributes
            return `行：${row}，列：${column}`
          } else {
            return `要素id: ${getFeatureId(options)}`
          }
        }

        return {
          id: layer.id,
          title: layer.title,
          children: leafData.map(item => {
            const showAttributeTableAndZoomIn = isShowAttributeTableAndZoomIn(item)
            // 处理影像图层查询到的信息
            const id = item.graphic?.id || uuid()
            item.title = getNodeTitle(item)
            item.id = id
            item.key = id
            item.isLeaf = true
            // 三维图层不进行属性表的要素查询
            item.showAttributeTable = showAttributeTableAndZoomIn
            // 三维要素的包围盒范围通过oid获取不到精确的值，不进行缩放
            item.showZoomIn = showAttributeTableAndZoomIn
            return item
          })
        }
      } else {
        return children
      }
    }
  }

  /**
   * 打开弹窗
   */
  function _openPopup(displayOptions, longitude, latitude, xoffset, yoffset) {
    // 如果有已经打开的气泡框先进行关闭
    _closePopup()

    const payload = {
      displayOptions,
      popupOptions: {
        component: state.pickShowStyle.popupStyle.component,
        anchor: state.pickShowStyle.popupStyle.anchor,
        nameWidth: state.pickShowStyle.popupStyle.nameWidth,
        valueWidth: state.pickShowStyle.popupStyle.valueWidth,
        prevent: !state.showPickPopup
      }
    }

    // 发送弹窗前事件
    emit('beforePopupOpen', payload)

    // 如果响应者阻止了弹窗，则不创建弹窗
    if (!payload.popupOptions.prevent) {
      popup = createMapPopup(
        viewState.engine,
        viewState.engineContext,
        {
          longitude,
          latitude
        },
        {
          anchor: payload.popupOptions.anchor,
          offset: [xoffset, yoffset],
          content: payload.popupOptions.component || PickPopup,
          props: {
            displayOptions,
            nameWidth: payload.popupOptions.nameWidth,
            valueWidth: payload.popupOptions.valueWidth,
            featureCount: state.currentShowFeatures.length,
            featureTreeData: state.featureTreeData,
            openAtrributeTable: _openAtrributeTable,
            openAllAtrributeTable: _openAllAtrributeTable,
            zoomIn: _zoomIn,
            highlightStyleFeature: _highlightStyleFeature,
            pickPopupClose: _pickPopupClose
          }
        },
        componentInstance
      )
      popup.openPopup()
    }
  }

  /**
   * 关闭弹窗
   */
  function _closePopup() {
    if (popup) {
      popup.closePopup()
      popup = null
    }

    // 移除二维要素高亮
    if (prevFeature) {
      graphicsLayer.remove(prevFeature)
      prevFeature = null
    }

    // 移除三维要素高亮
    if (prevLayer) {
      prevLayer.style = null
      prevLayer = null
    }
    emit('afterPopupClosed')
  }

  /**
   * 显示第一个要素信息的气泡框
   * @param coordinates 气泡框显示位置
   */
  function _showFristFeaturePopup(coordinates) {
    if (state.featureTreeData && state.featureTreeData.length) {
      // 获取树节点上的要素节点
      state.currentShowFeatures = []
      state.featureTreeData.forEach(item => {
        const featureNodes = _findCurrentShowFeature(item)

        state.currentShowFeatures.push(...featureNodes)
      })
      // 如果无要素则关闭气泡框
      if (state.currentShowFeatures.length) {
        _openPopup(state.currentShowFeatures, coordinates[0], coordinates[1], 0, 0)
      } else {
        _closePopup()
      }
    } else {
      _closePopup()
    }
  }

  /**
   * 查找第最后一个叶子节点
   * @param treeData 树结构数据
   * @returns 最后一个叶子节点
   */
  function _findCurrentShowFeature(treeData) {
    if (!treeData.children && treeData.isLeaf) {
      return [treeData]
    }

    let leafNodes = []
    for (const child of treeData.children) {
      leafNodes = leafNodes.concat(_findCurrentShowFeature(child))
    }
    return leafNodes
  }

  /**
   * 打开属性表
   * @param layer 当前要素所属图层
   */
  function _openAtrributeTable(layer) {
    state.layersParams = [{ layer }]
    const queryOtherOptions = {}
    emit('queryParamsChange', {
      queryLayers: state.layersParams,
      options: queryOtherOptions
    })

    tryOpenAttributeTable()
  }

  /**
   * 打开所有属性表
   */
  function _openAllAtrributeTable() {
    // 获取当前开启拾取图层中能够进行要素查询的图层
    const queryLayers = enablePickLayers.filter(layer =>
      [
        LayerType.IGSMapImage,
        LayerType.IGSFeature,
        LayerType.ArcGISMapImage,
        SubLayerType.ArcGISMapImageSub,
        SubLayerType.IGSMapImageSub
      ].includes(layer.type)
    )

    // 组装查询参数
    state.layersParams = queryLayers.map(layer => {
      const layerParams = {
        layer,
        sublayers: layer.allSublayers
          ? layer.allSublayers.items
              .filter(sublayer => !['Group', 'Group Layer'].includes(sublayer.originLayerType))
              .map(sublayer => ({
                layer: sublayer
              }))
          : null
      }
      return layerParams
    })
    const queryOtherOptions = {}
    emit('queryParamsChange', {
      queryLayers: state.layersParams,
      options: queryOtherOptions
    })
    tryOpenAttributeTable()
  }

  /**
   * 缩放至要素
   * @param feature feature对象
   */
  function _zoomIn(feature) {
    const extent = Geometry.fromJSON(feature.geometry).extent
    viewState.view.flyTo({ extent })
  }

  /**
   * 高亮要素
   * @param displayOption 气泡框展示信息
   */
  function _highlightStyleFeature(displayOption) {
    if (!state.showPickHighlight) {
      return
    }

    const { graphic, layer } = displayOption
    // 二维图层高亮要素，三维图层高亮模型区域
    if (
      [SubLayerType.ArcGISMapImageSub, SubLayerType.IGSMapImageSub, LayerType.IGSFeature, LayerType.IGSImage].includes(
        layer.type
      )
    ) {
      if (!graphicsLayer) {
        graphicsLayer = new zondy.layer.GraphicsLayer()
        viewState.view.graphicsLayers.add(graphicsLayer)
      } else {
        graphicsLayer.remove(prevFeature)
      }

      let feature
      // 影像图层无graphic对象，自行构建高亮区域
      if (graphic) {
        // 要素图层需要克隆一份，避免直接修改要素图层中的feature对象
        feature = graphic.clone()

        // 设置高亮样式
        _setFeatureHighlightStyle(feature)

        graphicsLayer.add(feature)
      } else {
        // 拿到拾取点的地理坐标
        const {
          graphicCoordinates: { x, y }
        } = displayOption.attributes
        // 扩展范围为0.01度
        const extendRange = 0.01
        const bbox: [number, number, number, number] = [
          x - extendRange / 2, // 最小经度
          y - extendRange / 2, // 最小纬度
          x + extendRange / 2, // 最大经度
          y + extendRange / 2 // 最大纬度
        ]
        const { geometry } = bboxPolygon(bbox)
        feature = new Feature({ geometry: Geometry.fromJSON(geometry) })

        // 设置高亮样式
        _setFeatureHighlightStyle(feature)
        graphicsLayer.add(feature)
      }
      // 记录当前高亮要素
      prevFeature = feature
    } else {
      if (prevLayer) {
        prevLayer.style = null
      }

      // 场景图层获取innerLayer需要传图层对象和场景子图层对象或者对应的图层id
      const innerLayer = sceneView.getInnerLayer(layer.layer ? layer.layer : layer, layer.layer ? layer : undefined)

      let id
      let conditions
      const highlightFeatureStyle = state.pickShowStyle.highlightFeatureStyle.fill.color
      if (innerLayer.version === '2.1') {
        id = graphic.attributes.TID
        conditions = [['${TID} === ${id}', highlightFeatureStyle]]
      } else {
        id = graphic.attributes.OID
        conditions = [['${OID} === ${id}', highlightFeatureStyle]]
      }

      innerLayer.style = new Cesium.Cesium3DTileStyle({
        defines: {
          id
        },
        color: {
          conditions
        }
      })

      prevLayer = innerLayer
    }
  }

  /**
   * 拾取气泡框关闭事件
   */
  function _pickPopupClose() {
    _closePopup()
  }

  /**
   * 设置要素为高亮样式
   * @param feature 要素
   */
  function _setFeatureHighlightStyle(feature) {
    _updateFeatureStyle(feature, state.pickShowStyle.highlightFeatureStyle)
  }

  /**
   * 更新要素样式
   * @param feature 要素
   * @param showStyle 显示样式
   */
  function _updateFeatureStyle(feature, showStyle) {
    const { geometry } = feature
    let symbol

    if (geometry === null) {
      return
    }

    switch (geometry.type) {
      case GeometryType.point:
      case GeometryType.multiPoint:
        symbol = zondy.symbol.Symbol.fromJSON(showStyle.marker)
        break
      case GeometryType.lineString:
      case GeometryType.multiLineString:
        symbol = zondy.symbol.Symbol.fromJSON(showStyle.line)
        break
      case GeometryType.polygon:
      case GeometryType.multiPolygon:
        symbol = zondy.symbol.Symbol.fromJSON(showStyle.fill)
        break
      default:
        break
    }

    feature.symbol = symbol
  }

  /**
   * 销毁graphicLayer

   */
  function _destroyGraphicLayer() {
    if (graphicsLayer) {
      viewState.view.graphicsLayers.remove(graphicsLayer)
      graphicsLayer = null
    }
  }

  return {
    ...toRefs(state),
    queryResult,
    attributeTableContainerElement,
    handlePickChangeClick,
    getAttributeTableMaxHeight,
    destroyAttributeTable,
    clearState
  }
}
