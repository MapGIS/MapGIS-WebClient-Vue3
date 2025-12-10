import { lineString, polygon, point } from '@turf/helpers'

/**
 * 计算当前绘制的几何图形对象范围
 * @param geometry 当前绘制的几何图形对象
 * @returns 当前绘制的几何图形对象范围
 */
export function calcGeometryRange(zondy, geometry) {
  const { GeometryType } = zondy.enum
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
export function calcBufferDistance(zondy, viewState, geometry, layer, bufferDistance, bufferUnit) {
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
        calcDistance = calcBufferDistanceByResolution(zondy, viewState, geometry, metersPerDegree, bufferDistance)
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
 * 计算缓冲距离(返回像素值)
 *
 * @param geometry 当前绘制的几何图形对象
 * @param layer 计算缓冲距离的图层
 * @returns 缓冲距离(像素)
 */
export function calcPixelDistance(zondy, viewState, geometry, layer, bufferDistance, bufferUnit) {
  // 默认缓冲距离(像素)
  let calcDistance = bufferDistance || 1

  if (layer && layer.spatialReference && layer.spatialReference.isWGS84) {
    // 设置一度代表多少米，纬度不同，数值也不同，此处取武汉附近的纬度
    const metersPerDegree = 103133.845

    // 根据不同单位将距离转换为像素
    switch (bufferUnit) {
      case 'kilometer':
        // 将千米转为米，再计算像素
        calcDistance = convertMeterToPixel(zondy, viewState, (bufferDistance * 1000) / metersPerDegree, geometry)
        break
      case 'meter':
        calcDistance = convertMeterToPixel(zondy, viewState, bufferDistance / metersPerDegree, geometry)
        break
      case 'centimeter':
        // 将厘米转为米，再计算像素
        calcDistance = convertMeterToPixel(zondy, viewState, bufferDistance / 100 / metersPerDegree, geometry)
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
function convertMeterToPixel(zondy, viewState, degreeDistance, geometry) {
  // 实现从度数到像素的转换逻辑
  // 这里需要根据当前视图的分辨率来计算
  const { GeometryType } = zondy.enum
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
    const zoomAndResolution = getZoomAndResolutionOnCesium(viewState, {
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
 * 根据分辨率计算缓冲距离
 * @param geometry 当前绘制的几何图形对象
 * @param metersPerDegree 每度多少米
 * @param bufferDistance 缓冲距离
 * @returns 缓冲距离
 */
export function calcBufferDistanceByResolution(zondy, viewState, geometry, metersPerDegree, bufferDistance) {
  const { GeometryType } = zondy.enum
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
    const zoomAndResolution = getZoomAndResolutionOnCesium(viewState, {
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
export function getZoomAndResolutionOnCesium(viewState, lnglat) {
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
