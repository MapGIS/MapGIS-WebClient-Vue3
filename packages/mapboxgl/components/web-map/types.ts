import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'
import type { zondy } from '@mapgis/webclient-common'
import { Map, Extent, Point } from '@mapgis/webclient-common'
import type { mapboxgl, MapViewMapboxgl } from '@mapgis/webclient-mapboxgl-plugin'

export const webMapProps = {
  /**
   * @description 地图视图容器ID
   */
  viewId: {
    type: String,
    default() {
      return `mapboxgl-${('' + Math.random()).split('.')[1]}`
    }
  },
  /**
   * @description 地图对象
   */
  map: {
    type: Map,
    default() {
      return new Map()
    }
  },
  /**
   * @description 地图视图中心点
   */
  center: {
    type: [Point, Array],
    default() {
      return new Point({ coordinates: [113, 30] })
    }
  },
  /**
   * @description 地图视图比例尺
   */
  scale: {
    type: Number
  },
  /**
   * @description 地图视图层级
   */
  zoom: {
    type: Number,
    default: 3
  },
  /**
   * @description 地图视图最小层级
   */
  minZoom: {
    type: Number
  },
  /**
   * @description 地图视图最大层级
   */
  maxZoom: {
    type: Number
  },
  /**
   * @description 地图视图范围
   */
  extent: {
    type: Extent
  },
  /**
   * @description 地图视图最大显示范围
   */
  fullExtent: {
    type: Extent
  },
  /**
   * @description 是否初始显示状态栏
   */
  statusbar: {
    type: Boolean,
    default: false
  },
  /**
   * @description 初始化MapboxGL地图视图的额外参数
   */
  extensionOptions: {
    type: Object,
    default: () => ({})
  }
}

export const webMapEmits = {
  load: (payload: { zondy: zondy; mapboxgl: mapboxgl; mapViewMapboxgl: MapViewMapboxgl; map: Map }) => payload,
  initialized: (payload: { zondy: zondy; mapboxgl: mapboxgl; mapViewMapboxgl: MapViewMapboxgl; map: Map }) => payload
}

export type WebMapProps = ExtractPropTypes<typeof webMapProps>
export type WebMapEmits = typeof webMapEmits
