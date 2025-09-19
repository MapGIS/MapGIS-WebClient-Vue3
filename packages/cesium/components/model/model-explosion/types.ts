import { definePropType } from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

/**
 * 模型爆炸分组类型
 */
export enum ExplosionGroupType {
  Unique, // 单值
  Range // 分段
}

/**
 * 模型爆炸方向
 */
export enum ExplosionAxis {
  X = 'x', // x轴
  Y = 'y', // y轴
  Z = 'z' // z轴
}

export interface DataSourceItem {
  field: string
  translate: string
}

export interface FieldItem {
  field: string
  type: string
}

export const modelExplosionProps = {
  /**
   * @description 爆炸距离
   */
  explosionDistance: {
    type: Number,
    default: 500
  },

  /**
   * @description 爆炸方向
   */
  explosionDirection: {
    type: definePropType<ExplosionAxis>(String),
    default: ExplosionAxis.Y
  }
}

export const modelExplosionEmits = {}

export type ModelExplosionProps = ExtractPropTypes<typeof modelExplosionProps>
export type ModelExplosionEmits = typeof modelExplosionEmits
