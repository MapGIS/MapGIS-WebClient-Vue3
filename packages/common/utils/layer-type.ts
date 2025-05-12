import { zondy } from '@mapgis/webclient-common'

const { LayerType, SceneSubLayerType } = zondy.enum

/**
 * @description m3d图层
 */
export function isM3dCache(type: string) {
  return type === LayerType.m3dCache
}

/**
 * @description cesium3DTiles图层
 */
export function isCesium3DTiles(type: string) {
  return type === LayerType.cesium3DTiles
}

/**
 * @description 模型缓存图层
 */
export function isModelCache(type: string) {
  return isM3dCache(type) || isCesium3DTiles(type)
}

/**
 * @description 场景图层
 */
export function isScene(type: string) {
  return type === LayerType.scene
}

/**
 * @description 场景图层子图层-地形
 */
export function isSceneSubLayerTerrain(type: string) {
  return type === SceneSubLayerType.terrain
}

/**
 * @description 场景图层子图层-模型缓存
 */
export function isSceneSubLayerM3d(type: string) {
  return type === SceneSubLayerType.modelCache
}
