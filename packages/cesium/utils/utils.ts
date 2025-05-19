/**
 * 判断当前是否开启了深度检测
 * @returns true:开启,false:关闭
 */
export function isDepthTestAgainstTerrainEnabled(viewer) {
  return viewer.scene.globe.depthTestAgainstTerrain
}

/**
 * 设置是否开启深度检测
 * @param {*} enabled true:开启，false:关闭
 */
export function setDepthTestAgainstTerrainEnabled(viewer, enabled) {
  viewer.scene.globe.depthTestAgainstTerrain = enabled
}

/**
 * 获取FarToNearRatio值，使用正常深度缓冲时,多视锥(multi-frustum)的远近比
 * @returns FarToNearRatio值
 */
export function getFarToNearRatio(viewer) {
  return viewer.scene.farToNearRatio
}

/**
 * 设置FarToNearRatio值
 * @param {Number} ratio 远近比
 */
export function setFarToNearRatio(viewer, ratio) {
  viewer.scene.farToNearRatio = ratio
}

/**
 * 判断当前是否开启了对数深度缓存区
 * @returns true:开启,false:关闭
 */
export function isLogarithmicDepthBufferEnabled(viewer) {
  return viewer.scene.logarithmicDepthBuffer
}

/**
 * 判断当前浏览器是否支持开启对数深度缓存区
 * @returns true:支持,false:不支持
 */
export function isLogarithmicDepthBufferSupported() {
  if (navigator.userAgent.indexOf('Linux') > 0 && navigator.userAgent.indexOf('Firefox') > 0) {
    return false
  } else {
    return true
  }
}

/**
 * 设置是否开启对数深度缓存区
 * @param {*} enabled true:开启，false:关闭
 */
export function setLogarithmicDepthBufferEnabled(viewer, enabled) {
  viewer.scene.logarithmicDepthBuffer = enabled
}

/**
 * 判断当前是否开启了软阴影
 * @returns true:开启,false:关闭
 */
export function isSoftShadowsEnabled(viewer) {
  return viewer.shadowMap.softShadows
}

/**
 * 设置是否开启软阴影
 * @param {*} enabled true:开启，false:关闭
 */
export function setSoftShadowsEnabled(viewer, enabled) {
  viewer.shadowMap.softShadows = enabled
}

/**
 * 获取三维场景画布高宽
 * @returns {w:number; h: number}
 */
export function getWebGlobeCanvasSize(viewer) {
  const { canvas } = viewer
  return {
    w: canvas.clientWidth,
    h: canvas.clientHeight
  }
}

/**
 * 获取椭球坐标
 * @returns height
 */
export function getPickEllipsoid(Cesium, viewer) {
  const { w, h } = getWebGlobeCanvasSize(viewer)
  return viewer.camera.pickEllipsoid(new Cesium.Cartesian2(w / 2, h / 2))
}

/**
 * 获取地理坐标
 * @returns 地理坐标
 */
export function getCartographic(Cesium, viewer) {
  const pickEllipsoid = getPickEllipsoid(Cesium, viewer)
  return pickEllipsoid ? Cesium.Ellipsoid.WGS84.cartesianToCartographic(pickEllipsoid) : null
}

/**
 * 获取相机高度
 * @returns height
 */
export function getCameraHeight(viewer) {
  return viewer ? viewer.scene.globe.ellipsoid.cartesianToCartographic(viewer.camera.position).height : 0
}

/**
 * 获取相机的位置
 * @returns {null | {lng: number, lat: number, height: *}}
 */
export function getCameraPosition(Cesium, viewer) {
  const lnglat = getCartographic(Cesium, viewer)

  if (lnglat) {
    const { longitude, latitude } = lnglat
    const pi = Math.PI
    const lng = (longitude * 180) / pi
    const lat = (latitude * 180) / pi
    const height = getCameraHeight(viewer)
    return {
      lng,
      lat,
      height
    }
  }

  return null
}

/**
 * 将经纬度坐标数组转为笛卡尔坐标数组
 * @return { [number, number, number][] }
 */
export function getCartesian3FromDegrees(Cesium, coordinates: [number, number, number][]) {
  const cartesian3Array = coordinates.map(([lon, lat, height]) => {
    const cartesian = Cesium.Cartesian3.fromDegrees(lon, lat, height)
    return cartesian
  })
  return cartesian3Array
}

/**
 * 普通对象或数组 [r, g, b, a] 或字符串转 Cesium.Color 对象。
 * @param {String|Array|Object} val
 * @returns {Color}
 */
export function transformColor(Cesium, val) {
  if (val instanceof Cesium.Color) {
    return val
  } else if (val instanceof Array) {
    const [r, g, b, a] = val
    const alpha = a || 1
    return new Cesium.Color(r, g, b, alpha)
  } else if (typeof val === 'string') {
    return Cesium.Color.fromCssColorString(val)
  }
  return val
}
