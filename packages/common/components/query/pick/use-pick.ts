import { getCurrentInstance, onMounted, onUnmounted, reactive, toRefs, watch, onDeactivated, markRaw } from 'vue'
import type { SetupContext } from 'vue'
import type { PickProps, PickEmits } from './types'
import { useView, useElement } from '@mapgis/webclient-vue3-common-hooks'
import type { MapPopup } from '@mapgis/webclient-vue3-common-utils'
import { uuid } from '@mapgis/webclient-vue3-ui-utils'
import {
  findLayerByIdAsync,
  createGroupLayerService,
  createLayerService,
  createMapPopup,
  isScene,
  calcGeometryRange,
  calcBufferDistance,
  calcPixelDistance
} from '@mapgis/webclient-vue3-common-utils'
import { polygon } from '@turf/helpers'
import booleanDisjoint from '@turf/boolean-disjoint'
import booleanContains from '@turf/boolean-contains'
import { bboxPolygon } from '@turf/turf'
import { defaultQueryShowStyle } from '../feature-query/types'
import PickPopup from './pick-popup.vue'

export const usePick = (props: PickProps, emit: SetupContext<PickEmits>['emit']) => {
  const componentInstance = getCurrentInstance()

  const { viewState, zondy, map } = useView()

  const { createMapElement, destroyMapElement } = useElement()

  const { Cesium, sceneView } = viewState.engineContext.cesium

  const { Feature, FeatureSet } = zondy

  const { LayerType, SubLayerType, ViewEventType, MapEventType, GeometryType } = zondy.enum

  const { Geometry, Projection } = zondy.geometry

  const state = reactive({
    // 是否开启拾取
    enablePick: false,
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
  let pickLayers = []

  // 图层服务对象缓存
  const layerServiceCache = {}

  // graphicsLayer对象，用于高亮二维要素
  let graphicsLayer

  // 二维图层前一个高亮的要素
  let prevFeature

  // 三维图层前一个高亮要素的图层
  let prevSceneLayer

  // 拾取展示loading状态元素的ClassName
  const loadingElementClassName = 'mapgis-pick--loading'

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

  /**
   * 监听pickLayers变化
   */
  watch(
    () => [props.pickLayers, props.pickLayerIds],
    () => {
      _initPickLayers()
    }
  )

  onMounted(() => {
    // 注册图层变化事件，同步拾取图层列表
    map.on(MapEventType.layerChange, _mapLayerChange)
    // 注册图层加载完毕事件，同步拾取图层列表
    map.on(MapEventType.layerLoaded, _mapLayerLoaded)

    _init()
  })

  onUnmounted(() => {
    clearState()

    // 移除图层变化事件
    map.off(MapEventType.layerChange, _mapLayerChange)
    // 移除图层加载完毕事件
    map.off(MapEventType.layerLoaded, _mapLayerLoaded)
  })

  onDeactivated(() => {
    clearState()
  })

  /**
   * 开始进行拾取
   */
  function start() {
    if (!state.enablePick) {
      state.enablePick = true
      // 开启点击事件的监听
      _addMouseClickEventListener()
    }
  }

  /**
   * 清除查询状态和查询结果
   */
  function clearState() {
    state.enablePick = false
    // 关闭气泡框
    _closePopup()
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

    if (!state.enablePick) {
      clearState()
    }
    if (state.enablePick) {
      // 开启点击事件的监听
      _addMouseClickEventListener()
    }
  }

  /**
   * 初始化
   */
  function _init() {
    // 初始化能够进行拾取的图层列表
    _initPickLayers()

    if (state.enablePick) {
      // 开启点击事件的监听
      _addMouseClickEventListener()
    }
  }

  /**
   * 初始化能够进行拾取的图层列表
   */
  async function _initPickLayers() {
    if (props.pickLayers) {
      pickLayers = [...props.pickLayers]
    } else if (props.pickLayerIds) {
      pickLayers = []
      const promises = props.pickLayerIds.map(async item => {
        // 此处只查找图层对象，子图层对象使用layer.findSublayerById进行查找即可
        await findLayerByIdAsync({
          layerId: item.layerId,
          sublayerId: undefined,
          map,
          callback: layer => {
            if (layer) {
              if (item.sublayerIds && item.sublayerIds.length) {
                item.sublayerIds.forEach(sublayerId => {
                  const sublayer = layer.findSublayerById(sublayerId)
                  pickLayers.push(sublayer)
                })
              } else {
                pickLayers.push(layer)
              }
            }
          }
        })
      })
      await Promise.all(promises)
    }

    // 触发pickLayers变化事件
    _emitPickLayers()
  }

  /**
   * 图层变化事件
   * @param event 事件对象
   */
  function _mapLayerChange(event) {
    if (event.moved.length > 0 || event.added.length > 0 || event.removed.length > 0) {
      // 触发pickLayers变化事件
      _emitPickLayers()
    }
  }

  /**
   * 图层加载完毕事件
   */
  function _mapLayerLoaded() {
    // 触发pickLayers变化事件
    _emitPickLayers()
  }

  /**
   * 添加鼠标点击事件
   */
  function _addMouseClickEventListener() {
    viewState.view.on(ViewEventType.click, _handleMouseClickEventWrapper)
  }

  /**
   * 移除鼠标点击事件
   */
  function _removeMouseClickEventListener() {
    // 关闭点击事件
    viewState.view.off(ViewEventType.click, _handleMouseClickEventWrapper)
  }

  /**
   * 鼠标点击事件处理方法
   * @param event 点击事件返回对象
   */
  async function _handleMouseClickEventWrapper(event) {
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

    // 查找需要进行要素查询的图层（不管是否存在于map中，有些图层的关联图层不存在map中，只要类型符合，就可以进行查询）
    const queryLayers = pickLayers.filter(layer => {
      if (
        ([SubLayerType.ArcGISMapImageSub, SubLayerType.IGSMapImageSub].includes(layer.type) &&
          !['Group', 'Group Layer'].includes(layer.originLayerType)) ||
        [LayerType.ArcGISMapImage, LayerType.IGSMapImage, LayerType.IGSImage, LayerType.IGSFeature].includes(layer.type)
      ) {
        // 先判断图层是否可见
        if (!layer.visible) {
          return false
        }
        // 由于hitTest支持FeatureLayer，所以对于LayerType.IGSFeature，如果它在map则不需要再进行查询
        if (layer.type === LayerType.IGSFeature && map.findLayerById(layer.id)) {
          return false
        }

        return true
      }
    })

    // 获取拾取点的geometry对象
    let queryGeometry
    if (viewState.viewMode === '3D') {
      queryGeometry = Geometry.reduceDimension(event.mapPoint)
    } else {
      queryGeometry = event.mapPoint
    }

    // 获取geometry对象的范围
    const geometryRange = calcGeometryRange(zondy, queryGeometry)

    // 获取拾取点在图层范围内的图层进行查询
    const queryLayersInExtent = queryLayers.filter(layer => {
      // 将图层参考系转换为与拾取坐标点相同参考系
      const extentRange = Projection.project(layer.extent, queryGeometry.spatialReference)

      const { xmax, xmin, ymax, ymin } = extentRange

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
    const layersInExtent = queryLayersInExtent.filter(layer =>
      [LayerType.ArcGISMapImage, LayerType.IGSMapImage, LayerType.IGSImage, LayerType.IGSFeature].includes(layer.type)
    )
    const layerServiceCacheId = layersInExtent.map(layer => layer.id)
    _buildLayerServiceCache(layersInExtent)

    // 子图层对象
    const subLayersInExtent = queryLayersInExtent.filter(
      layer =>
        [SubLayerType.ArcGISMapImageSub, SubLayerType.IGSMapImageSub].includes(layer.type) &&
        !['Group', 'Group Layer'].includes(layer.originLayerType) &&
        layer.visible
    )
    const sublayerServiceCacheId = _buildSublayerServiceCache(subLayersInExtent)

    // 获取图层服务缓存中记录的id
    const queryServiceCacheId = [...layerServiceCacheId, ...sublayerServiceCacheId]

    // 根据id查找到对于的图层服务信息
    const queryResult = {}

    for (const id of queryServiceCacheId) {
      try {
        const { layerService, layerQueryMethodName, updateLayerQueryOptions } = layerServiceCache[id]

        let queryResultData = await layerService[layerQueryMethodName](
          updateLayerQueryOptions({ geometry: queryGeometry, layer: layerService.layer })
        )
        if (queryResultData instanceof Array) {
          // ArcGIS地图服务查询结果没有featureSet结构，需要将查询结果中相同图层的要素进行合并
          if (layerService.layer.type === LayerType.ArcGISMapImage) {
            queryResultData = _mergeArcGISMapImageQueryResult(queryResultData)
          }

          queryResult[id] = queryResultData.map(item => {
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
            attributes: { imageCoordinates, graphicCoordinates, ...queryResultData },
            layer: layerService.layer
          }
          queryResult[id] = [displayOption]
        }
      } catch (error) {
        console.error(error)
      }
    }

    if (result) {
      for (const item of result) {
        const { layer } = item
        // 如果是属性外置的m3d图层，options.graphic返回的是promise对象
        if (item.graphic instanceof Promise) {
          try {
            item.graphic = await item.graphic
          } catch (error) {
            // 如果解析失败，跳过这个要素
            continue
          }
        }

        // 通过hitTest获取到的对象组装成树结构时直接赋值给会state中的对象会被Vue劫持，影响性能
        // 对象较大不适合进行深拷贝，使用markRaw处理
        if (!queryResult[layer.id]) {
          queryResult[layer.id] = [markRaw(item)]
        } else {
          queryResult[layer.id].push(markRaw(item))
        }
      }
    }

    // 组装树结构数据
    _generateFeatureTreeData(queryResult)

    // 显示第一个要素
    _showFristFeaturePopup(_getLatLngCoordinate(event.mapPoint))

    // 传出拾取结果
    emit('pickedFeatures', { pickedFeatures: state.currentShowFeatures, pickedFeaturesTree: state.featureTreeData })
  }

  /**
   * 获取经纬度坐标数组
   * @param geometry 几何范围对象
   * @returns 经纬度坐标数组
   */
  function _getLatLngCoordinate(geometry) {
    let transformGeometry
    if (geometry.spatialReference.wkid === 4326) {
      transformGeometry = geometry
    } else {
      transformGeometry = Projection.project(
        geometry,
        new zondy.SpatialReference({
          wkid: 4326
        })
      )
    }
    return transformGeometry.coordinates
  }

  /**
   * 将查询结果进行合并
   * @param queryResultData 查询结果
   * @returns 合并后的查询结果
   */
  function _mergeArcGISMapImageQueryResult(queryResultData) {
    // 组装成featureSet结构
    const result = []
    const layerGroups = {}
    queryResultData.forEach(item => {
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
   * 传出能够进行拾取的图层
   */
  function _emitPickLayers() {
    const allPickLayers = map.layers.items.filter(layer => defaultLayerTypes.includes(layer.type) && layer.visible)

    // 如果没有传入拾取图层则使用地图视图上能够进行拾取的图层
    if (!props.pickLayers && !props.pickLayerIds) {
      pickLayers = allPickLayers
    }

    // 发送可拾取的图层列表
    emit('pickLayers', pickLayers)
  }

  /**
   * 根据图层列表构建图层服务缓存
   * @param layers 图层列表
   */
  function _buildLayerServiceCache(layers) {
    layers.forEach(layer => {
      // 获取子图层, IGS影像图层无allSublayers属性
      const sublayers = layer.allSublayers ? _getVisbleSublayers(layer.allSublayers.items) : []

      _buildOrCreateLayerService(
        layer,
        sublayers.filter(item => item.visible).map(item => item.id),
        true
      )
    })
  }

  /**
   * 获取图层可见状态的子图层列表
   * @param allSublayers 子图层列表
   * @returns 可见状态的子图层列表
   */
  function _getVisbleSublayers(allSublayers) {
    // 先过滤隐藏的子图层
    let visibleSublayers = allSublayers.filter(
      item => item.visible && !['Group', 'Group Layer'].includes(item.originLayerType)
    )
    // 找到组图层，根据组图层的状态过滤组图层下的子图层
    const groupLayers = allSublayers.filter(
      item => ['Group', 'Group Layer'].includes(item.originLayerType) && !item.visible
    )
    if (groupLayers.length) {
      groupLayers.forEach(item => {
        visibleSublayers = visibleSublayers.filter(sublayer => {
          return !_checkParentLayerIsTargetLayer(sublayer, item)
        })
      })
    }

    return visibleSublayers
  }

  /**
   * 判断layer对象的父级图层是否是目标layer对象
   * @param layer layer对象
   * @param targetLayer 目标layer对象
   * @returns true/false
   */
  function _checkParentLayerIsTargetLayer(layer, targetLayer) {
    if (layer?.parent?.id === targetLayer.id) {
      return true
    }

    if (layer?.parent?.parent) {
      return _checkParentLayerIsTargetLayer(layer.parent, targetLayer)
    } else {
      return false
    }
  }

  /**
   * 根据子图层列表构建图层服务缓存
   * @param sublayers 子图层列表
   */
  function _buildSublayerServiceCache(sublayers) {
    const tempCache = {}

    sublayers.forEach(sublayer => {
      const parentLayerId = sublayer.layer.id
      if (!tempCache[parentLayerId]) {
        tempCache[parentLayerId] = { layer: sublayer.layer, sublayerIds: [sublayer.id] }
      } else {
        tempCache[parentLayerId].sublayerIds.push(sublayer.id)
      }
    })

    Object.keys(tempCache).forEach(parentLayerId => {
      const record = tempCache[parentLayerId]
      _buildOrCreateLayerService(record.layer, record.sublayerIds)
    })

    return Object.keys(tempCache)
  }

  /**
   * 创建图层服务缓存
   * @param layer 图层对象
   * @param sublayerIds 子图层id数组
   * @param useCurrentSublayerIds 是否使用当前子图层id数组
   */
  function _buildOrCreateLayerService(layer, sublayerIds, useCurrentSublayerIds = false) {
    // 不存在则构建图层服务对象
    if (!layerServiceCache[layer.id]) {
      _buildLayerService(layer, sublayerIds)
    } else {
      _updateLayerService(layer, sublayerIds, useCurrentSublayerIds)
    }
  }

  /**
   * 构建图层的layerService对象
   * @param layer 图层对象
   * @param sublayerIds 子图层id数组
   */
  function _buildLayerService(layer, sublayerIds) {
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
              layerQueryOptions.distance = calcPixelDistance(
                zondy,
                viewState,
                geometry,
                props.bufferDistance,
                props.bufferUnit
              )
            } else {
              layerQueryOptions.distance = calcBufferDistance(
                zondy,
                viewState,
                geometry,
                props.bufferDistance,
                props.bufferUnit
              )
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
          updateLayerQueryOptions: ({ geometry }) => {
            layerQueryOptions.geometry = geometry
            layerQueryOptions.distance = calcBufferDistance(
              zondy,
              viewState,
              geometry,
              props.bufferDistance,
              props.bufferUnit
            )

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
   * @param useCurrentSublayerIds 是否使用当前子图层id数组
   */
  function _updateLayerService(layer, sublayerIds, useCurrentSublayerIds) {
    const layerType = layer.type
    switch (layerType) {
      case LayerType.IGSMapImage:
      case LayerType.ArcGISMapImage:
        // 如果存在则更新layerQueryOptions中的layerDefs属性
        const { layerQueryOptions } = layerServiceCache[layer.id]
        // 每次拾取图层会更新layerservice中的layerDefs对象，只需要考虑新增的子图层id，在layerDefs中添加即可
        if (useCurrentSublayerIds) {
          layerQueryOptions.layerDefs = sublayerIds.map(item => {
            return { layerId: item }
          })
        } else {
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
   * 组装树结构要素数据
   * @param queryResult 组装树结构数据
   */
  function _generateFeatureTreeData(queryResult) {
    // 获取图层id
    const layerIds = Object.keys(queryResult)
    state.featureTreeData = []
    if (layerIds && layerIds.length) {
      // 将图层id按照当前视图上图层加载的先后顺序排列
      let sortLayerIds = []
      // 根据pickLayers中的顺序排序
      pickLayers.forEach(layer => {
        if (layerIds.includes(layer.id)) {
          sortLayerIds.push(layer.id)
        }
      })
      // 由于后加载的图层在上面，会先显示，将排序反过来
      sortLayerIds = sortLayerIds.reverse()

      // 组装树结构
      sortLayerIds.forEach(layerId => {
        const layer = pickLayers.find(layer => layer.id === layerId)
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
                title: `要素ID: ${featureId}`,
                graphic: item,
                layer: currentLeafData.layer,
                isLeaf: true,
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
              } else if (graphic.attributes.tid !== undefined) {
                featureId = graphic.attributes.tid
              }
              const feature = {
                id: graphic.id,
                key: graphic.id,
                title: `要素ID: ${featureId}`,
                graphic,
                layer: sublayer,
                isLeaf: true,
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
          } else if (attributes.tid !== undefined) {
            featureId = attributes.tid
          }
          return featureId
        }

        // 是否展示缩放至按钮
        const isShowZoomIn = options => {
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
            return `行: ${row}，列: ${column}`
          } else {
            return `要素ID: ${getFeatureId(options)}`
          }
        }

        return {
          id: layer.id,
          title: layer.title,
          children: leafData.map(item => {
            const showZoomIn = isShowZoomIn(item)
            // 处理影像图层查询到的信息
            const id = item.graphic?.id || uuid()
            item.title = getNodeTitle(item)
            item.id = id
            item.key = id
            item.isLeaf = true
            // 三维要素的包围盒范围通过oid获取不到精确的值，不进行缩放
            item.showZoomIn = showZoomIn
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
  function _openPopup(pickedFeatures, longitude, latitude, xoffset, yoffset) {
    // 如果有已经打开的气泡框先进行关闭
    _closePopup()

    const payload = {
      pickedFeatures,
      popupOptions: {
        component: state.pickShowStyle.popupStyle.component,
        anchor: state.pickShowStyle.popupStyle.anchor,
        nameWidth: state.pickShowStyle.popupStyle.nameWidth,
        valueWidth: state.pickShowStyle.popupStyle.valueWidth,
        prevent: !props.showPickPopup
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
            pickedFeatures,
            nameWidth: payload.popupOptions.nameWidth,
            valueWidth: payload.popupOptions.valueWidth,
            featureCount: state.currentShowFeatures.length,
            featureTreeData: state.featureTreeData,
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
    if (prevSceneLayer) {
      prevSceneLayer.style = null
      prevSceneLayer = null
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
    if (!props.enableHighlight) {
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
        // 使用Feature.clone()得到的feature对象，在mapboxgl上添加再删除后再次添加feature会消失
        const graphicClone = graphic.toJSON()
        delete graphicClone.id
        feature = Feature.fromJSON(graphicClone)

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
      if (prevSceneLayer) {
        prevSceneLayer.style = null
      }

      // 场景图层获取innerLayer需要传图层对象和场景子图层对象或者对应的图层id
      const innerLayer = sceneView.getInnerLayer(layer.layer ? layer.layer : layer, layer.layer ? layer : undefined)

      let id
      let conditions
      const highlightFeatureStyle = state.pickShowStyle.highlightFeatureStyle.fill.color
      if (innerLayer.version === '2.1') {
        id = graphic.attributes.tid
        conditions = [['${tid} === ${id}', highlightFeatureStyle]]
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

      prevSceneLayer = innerLayer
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
    handlePickChangeClick,
    start,
    clearState
  }
}
