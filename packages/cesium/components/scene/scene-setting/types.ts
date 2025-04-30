import {} from '@mapgis/webclient-vue3-ui-utils'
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
   * @description 是否显示状态栏
   */
  statusbar: {
    type: Boolean,
    default: true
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
  },
  /**
   * @description 是否开启光照
   */
  lighting: {
    type: Boolean,
    default: false
  },
  /**
   * @description 光照模式
   */
  lightMode: {
    type: String,
    default: 'DAYNIGHT_SHADING',
    validator: v => ['DAYNIGHT_SHADING', 'VERTEX_LIGHTING'].includes(v)
  },
  /**
   * @description 光照颜色
   */
  lightColor: {
    type: String,
    default: 'rgba(255,255,255,255)'
  },
  /**
   * @description 光照强度，取值范围[0,5]
   */
  lightIntensity: {
    type: Number,
    default: 2
  },
  /**
   * @description 是否显示太阳
   */
  sun: {
    type: Boolean,
    default: true
  },
  /**
   * @description 是否显示月亮
   */
  moon: {
    type: Boolean,
    default: true
  },
  /**
   * @description 是否显示天空盒
   */
  skyBox: {
    type: Boolean,
    default: true
  },
  /**
   * @description 是否显示云层
   */
  cloud: {
    type: Boolean,
    default: false
  },
  /**
   * @description 云层参数，{speed: 周期/秒}
   */
  cloudParams: {
    type: Object,
    default: () => {
      return {
        speed: 5
      }
    }
  },
  /**
   * @description 是否显示下雨效果
   */
  rain: {
    type: Boolean,
    default: false
  },
  /**
   * @description 下雨效果参数，{speed: 雨丝速度,alpha: 透明度,angle: 倾斜角度,rainLength: 雨丝附加长度,factor: 场景混合度}
   */
  rainParams: {
    type: Object,
    default: () => {
      return { speed: 18, alpha: 0.6, angle: -30, rainLength: 1, factor: 0.1 }
    }
  },
  /**
   * @description 是否显示下雪效果
   */
  snow: {
    type: Boolean,
    default: false
  },
  /**
   * @description 下雪效果参数，{scale: 雪粒,size: 雪密度}
   */
  snowParams: {
    type: Object,
    default: () => {
      return { scale: 5, size: 5 }
    }
  },
  /**
   * @description 是否显示起雾效果
   */
  fog: {
    type: Boolean,
    default: false
  },
  /**
   * @description 起雾效果参数，{alpha: 头透明度,fogcolor: 雾颜色}
   */
  fogParams: {
    type: Object,
    default: () => {
      return { alpha: 0.5, fogcolor: 'rgba(1.0,1.0,1.0,0.0)' }
    }
  },
  /**
   * @description 是否显示雾化效果
   */
  fogEffect: {
    type: Boolean,
    default: false
  },
  /**
   * @description 雾化效果参数，{density: 密度}
   */
  fogEffectParams: {
    type: Object,
    default: () => {
      return { density: 0.0002 }
    }
  },
  /**
   * @description 黑白照片
   */
  blackAndWhite: {
    type: Boolean,
    default: false
  },
  /**
   * @description 夜视效果
   */
  nightVision: {
    type: Boolean,
    default: false
  },
  /**
   * @description 场景泛光
   */
  bloom: {
    type: Boolean,
    default: false
  },
  /**
   * @description 泛光亮度，取值范围[-0.6, 0.2]
   */
  bloomBrightness: {
    type: Number,
    default: -0.3
  },
  /**
   * @description 泛光对比度，取值范围[-255, 255]
   */
  bloomContrast: {
    type: Number,
    default: 128
  }
}

export const sceneSettingEmits = {}

export type SceneSettingProps = ExtractPropTypes<typeof sceneSettingProps>
export type SceneSettingEmits = typeof sceneSettingEmits
