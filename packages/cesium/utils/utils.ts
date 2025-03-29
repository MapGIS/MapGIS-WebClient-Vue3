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
