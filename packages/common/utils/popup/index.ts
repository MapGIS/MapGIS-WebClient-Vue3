import type { ComponentInternalInstance } from 'vue'
import type { EngineContext } from '../types'
import { EngineEnum } from '../types'
import type { PopupPosition, PopupOptions, MapPopup } from './popup'

import { CesiumMapPopup } from './cesium-popup'
import { MapboxGLMapPopup } from './mapboxgl-popup'
import { LeafletMapPopup } from './leaflet-popup'

export * from './popup'

/**
 * 根据引擎类型自动创建对应的弹窗对象
 *
 * @param engine 引擎类型
 * @param position 弹窗位置
 * @param options 弹窗配置项
 * @returns 弹窗对象
 */
export function createMapPopup(
  engine: EngineEnum,
  engineContext: EngineContext,
  position: PopupPosition,
  options: PopupOptions,
  parentComponentInstance: ComponentInternalInstance
): MapPopup {
  switch (engine) {
    case EngineEnum.Cesium:
      return new CesiumMapPopup(engineContext, position, options, parentComponentInstance)
    case EngineEnum.MapboxGL:
      return new MapboxGLMapPopup(engineContext, position, options, parentComponentInstance)
    case EngineEnum.Leaflet:
      return new LeafletMapPopup(engineContext, position, options, parentComponentInstance)
    default:
      throw new Error(`Unsupported engine type: ${engine}`)
  }
}
