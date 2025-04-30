import { definePropType } from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export type ParticleSymbolItem = {
  id: string
  name: string
  icon: string
  [key: string]: any
}

// 定义 Particle 类型
export type ParticleItem = {
  id: string
  name: string
  image: string
  visible: boolean
  parameters: {
    symbolId: string
    position: {
      longitude: number
      latitude: number
      height: number
    }
    [key: string]: any
  }
}
export const particleSystemProps = {
  /**
   *  @description 符号列表
   */
  symbols: {
    type: definePropType<ParticleSymbolItem[]>(Array),
    default: () => []
  },
  /**
   *  @description 粒子列表
   */
  particles: {
    type: definePropType<ParticleItem[]>(Array),
    default: () => []
  }
}

export const particleSystemEmits = {}

export type ParticleSystemProps = ExtractPropTypes<typeof particleSystemProps>
export type ParticleSystemEmits = typeof particleSystemEmits
