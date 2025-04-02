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
