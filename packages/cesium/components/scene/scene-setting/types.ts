import {} from '@mapgis/client-vue-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const sceneSettingProps = {
  /**
   * @description 是否显示地球
   */
  earth: {
    type: Boolean,
    default: true
  },
  /**
   * @description 是否显示大气效果
   */
  skyAtmosphere: {
    type: Boolean,
    default: true
  },
  /**
   * @description 是否显示阴影效果
   */
  shadow: {
    type: Boolean,
    default: false
  },
  /**
   * @description 是否开启深度检测
   */
  depthTest: {
    type: Boolean,
    default: true
  },
  /**
   * @description 是否显示帧率
   */
  fps: {
    type: Boolean,
    default: false
  },
  /**
   * @description 是否显示时间轴
   */
  timeline: {
    type: Boolean,
    default: false
  },
  /**
   * @description 是否显示罗盘控件
   */
  compass: {
    type: Boolean,
    default: false
  },
  /**
   * @description 是否显示缩放控件
   */
  zoom: {
    type: Boolean,
    default: false
  },
  /**
   * @description 设置场景视图模式
   */
  viewMode: {
    type: String,
    default: '3D',
    validator: v => ['3D', '2D', '2.5D'].includes(v)
  },
  /**
   * @description 是否开启颜色校正
   */
  colorCorrection: {
    type: Boolean,
    default: false
  },
  /**
   * @description 场景亮度，取值范围[-1,1]
   */
  brightness: {
    type: Number,
    default: 0.0
  },
  /**
   * @description 场景对比度，取值范围[0,2]
   */
  contrast: {
    type: Number,
    default: 1.0
  },
  /**
   * @description 场景色调，取值范围[-1,1]
   */
  hue: {
    type: Number,
    default: 0.0
  },
  /**
   * @description 场景饱和度，取值范围[-1,1]
   */
  saturation: {
    type: Number,
    default: 0.0
  },
  /**
   * @description 场景曝光度，取值范围[-1,1]
   */
  exposure: {
    type: Number,
    default: 0.0
  },
  /**
   * @description 是否开启地表自适应透明
   */
  adaptiveTransparency: {
    type: Boolean,
    default: false
  },
  /**
   * @description 地表自适应透明参数，{distanceNear: 近距离, distanceFar: 远距离}
   */
  adaptiveTransparencyParams: {
    type: Object,
    default: () => {
      return { distanceNear: 100, distanceFar: 10000 }
    }
  },
  /**
   * @description 是否开启地下模式
   */
  underground: {
    type: Boolean,
    default: false
  },
  /**
   * @description 地下模式参数，{surfaceTransparency: 地表透明度, imageryAlphaIndependent: 影像透明度独立控制}
   */
  undergroundParams: {
    type: Object,
    default: () => {
      return { surfaceTransparency: 0.5, imageryAlphaIndependent: false }
    }
  },
  /**
   * @description Field of View，设置视野角度
   */
  fov: {
    type: Number,
    default: 60
  }
}

export const sceneSettingEmits = {}

export type SceneSettingProps = ExtractPropTypes<typeof sceneSettingProps>
export type SceneSettingEmits = typeof sceneSettingEmits
