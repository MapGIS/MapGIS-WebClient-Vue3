import {} from '@mapgis/client-vue-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const particleSystemProps = {
  /**
   *  @description 粒子列表
   */
  particles: {
    type: Array,
    default: () => []
  }
}

export const particleSystemEmits = {}

export type ParticleSystemProps = ExtractPropTypes<typeof particleSystemProps>
export type ParticleSystemEmits = typeof particleSystemEmits
