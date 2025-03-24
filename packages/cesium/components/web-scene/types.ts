import {} from '@mapgis/client-vue-ui-utils'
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
   * @description 场景视图地图对象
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
   * @description 场景视图初始化时，跳转的范围，如果设置了就会跳转，不设置就不跳转
   */
  extent: {
    type: Extent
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
  load: (payload: { zondy: zondy; Cesium: Cesium; viewer: Cesium.Viewer; sceneView: SceneViewCesium }) => payload
}

export type WebSceneProps = ExtractPropTypes<typeof webSceneProps>
export type WebSceneEmits = typeof webSceneEmits
