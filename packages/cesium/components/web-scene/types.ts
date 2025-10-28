import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'
import type { zondy } from '@mapgis/webclient-common'
import { Map, Extent, Point } from '@mapgis/webclient-common'
import type { Cesium, SceneViewCesium } from '@mapgis/webclient-cesium-plugin'

export const webSceneProps = {
  /**
   * @description Cesium.js 路径
   */
  libPath: {
    type: String
  },
  /**
   * @description 场景视图容器ID
   */
  viewId: {
    type: String,
    default() {
      return `cesium-${('' + Math.random()).split('.')[1]}`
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
   * @description 场景视图中心点
   */
  center: {
    type: [Point, Array],
    default() {
      return new Point({ coordinates: [113, 30, 10000] })
    }
  },
  /**
   * @description 场景视图比例尺
   */
  scale: {
    type: Number
  },
  /**
   * @description 场景视图层级
   */
  zoom: {
    type: Number
  },
  /**
   * @description 场景视图最小层级
   */
  minZoom: {
    type: Number
  },
  /**
   * @description 场景视图最大层级
   */
  maxZoom: {
    type: Number
  },
  /**
   * @description 场景视图范围
   */
  extent: {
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
   * @description 初始化Cesium场景视图的额外参数
   */
  extensionOptions: {
    type: Object,
    default: () => ({})
  }
}

export const webSceneEmits = {
  load: (payload: {
    zondy: zondy
    Cesium: Cesium
    viewer: Cesium.Viewer
    sceneViewCesium: SceneViewCesium
    map: Map
  }) => payload
}

export type WebSceneProps = ExtractPropTypes<typeof webSceneProps>
export type WebSceneEmits = typeof webSceneEmits
