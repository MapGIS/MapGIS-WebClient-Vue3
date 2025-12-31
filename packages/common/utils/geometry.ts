import { lineString, polygon, point } from '@turf/helpers'

const DPI = 96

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
export function calcBufferDistance(zondy, viewState, geometry, bufferDistance, bufferUnit) {
  const { getMetersPerSpatialReference } = zondy.util

  // 默认缓冲距离，单位和图层的坐标系挂钩
  let calcDistance = 0.0001

  // 转为相同单位进行计算 单位: 米/坐标系单位
  const metersPerCoordinateUnit = getMetersPerSpatialReference(geometry.spatialReference)
  // 是否手动输入
  switch (bufferUnit) {
    case 'pixel':
    default:
      // 根据分辨率计算缓冲距离
      calcDistance = calcBufferDistanceByResolution(zondy, viewState, metersPerCoordinateUnit, bufferDistance)
      break
    case 'kilometer':
      // 将千米转为米，之后计算缓冲距离
      calcDistance = (bufferDistance * 1000) / metersPerCoordinateUnit
      break
    case 'meter':
      calcDistance = bufferDistance / metersPerCoordinateUnit
      break
    case 'centimeter':
      // 将厘米转为米，之后计算缓冲距离
      calcDistance = bufferDistance / 100 / metersPerCoordinateUnit
      break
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
export function calcPixelDistance(zondy, viewState, geometry, bufferDistance, bufferUnit) {
  // 默认缓冲距离(像素)
  let calcDistance = bufferDistance || 1

  // 根据不同单位将距离转换为像素
  switch (bufferUnit) {
    case 'kilometer':
      // 将千米转为米，再计算像素
      calcDistance = convertMeterToPixel(zondy, viewState, bufferDistance * 1000, geometry)
      break
    case 'meter':
      calcDistance = convertMeterToPixel(zondy, viewState, bufferDistance, geometry)
      break
    case 'centimeter':
      // 将厘米转为米，再计算像素
      calcDistance = convertMeterToPixel(zondy, viewState, bufferDistance / 100, geometry)
      break
    case 'pixel':
    default:
      // 已经是像素单位，直接使用
      calcDistance = bufferDistance
      break
  }

  return calcDistance
}

/**
 * 将距离(米)转换为像素距离
 * @param degreeDistance 距离(米)
 * @param geometry 几何对象
 * @returns 像素距离
 */
function convertMeterToPixel(zondy, viewState, bufferDistance, geometry) {
  const { getMetersPerSpatialReference } = zondy.util

  // 转为相同单位进行计算 单位: 米/坐标系单位
  const metersPerCoordinateUnit = getMetersPerSpatialReference(geometry.spatialReference)

  // 根据比例尺计算分辨率  坐标系单位/像素
  const resolution = getViewResolution(zondy, viewState)

  // 获取bufferDistance等于多少坐标系单位
  const coordinateUnit = bufferDistance / metersPerCoordinateUnit

  // 将坐标系单位转为像素
  const pixel = coordinateUnit / resolution
  return pixel
}

/**
 * 根据分辨率计算缓冲距离
 * @param metersPerCoordinateUnit 米/坐标系单位
 * @param bufferDistance 缓冲距离
 * @returns 缓冲距离
 */
export function calcBufferDistanceByResolution(zondy, viewState, metersPerCoordinateUnit, bufferDistance) {
  const { getMetersPerSpatialReference } = zondy.util

  // 根据比例尺计算分辨率  坐标系单位/像素
  const resolution = getViewResolution(zondy, viewState)
  // 获取设置的像素对应的坐标系单位
  const pixelRange = resolution * bufferDistance
  // 不确定投影坐标系,统一转为相同单位进行计算 单位: 米/坐标系单位
  const viewMetersPerCoordinateUnit = getMetersPerSpatialReference(viewState.view.spatialReference)

  // 将设置的像素对应的坐标系单位转为米后除以geometry中相同的坐标系单位得到缓冲距离
  const calcDistance = (pixelRange * viewMetersPerCoordinateUnit) / metersPerCoordinateUnit

  return calcDistance
}

/**
 * 获取当前视图分辨率
 * @returns 当前视图分辨率
 */
export function getViewResolution(zondy, viewState) {
  const { TileInfoUtil } = zondy.util
  // 获取当前视图比例尺
  const scale = viewState.view.getScale()
  // 获取当前视图的投影坐标系
  const spatialReference = viewState.view.spatialReference
  // 根据比例尺计算分辨率  坐标系单位/像素
  const resolution = TileInfoUtil.scaleToResolution(scale, DPI, spatialReference)
  return resolution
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
