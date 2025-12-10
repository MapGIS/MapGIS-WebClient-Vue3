import { LayerType, SubLayerType } from '@mapgis/webclient-common'

/**
 * @description M3D模型缓存图层
 */
export function isM3dCache(type: string) {
  return type === LayerType.M3DModelCache
}

/**
 * @description Cesium 3D Tiles模型缓存图层
 */
export function isCesium3DTiles(type: string) {
  return type === LayerType.cesium3DTilesModelCache
}

/**
 * @description 模型缓存图层
 */
export function isModelCache(type: string) {
  return isM3dCache(type) || isCesium3DTiles(type)
}

/**
 * @description IGS场景图层
 */
export function isScene(type: string) {
  return type === LayerType.IGSScene
}

/**
 * @description IGS场景图层子图层-地形
 */
export function isSceneSubLayerTerrain(type: string) {
  return type === SubLayerType.IGSSceneSubTerrian
}

/**
 * @description IGS场景图层子图层-M3D模型缓存
 */
export function isSceneSubLayerM3d(type: string) {
  return type === SubLayerType.IGSSceneSubM3DCache
}
