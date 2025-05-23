import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export enum CuttingTypeEnum {
  Axis, // 坐标轴剖切
  PolyLine, // 绘制剖切面进行剖切
  Polygon // 绘制裁剪体进行剖切
}

export const modelCuttingProps = {}

export const modelCuttingEmits = {}

export type ModelCuttingProps = ExtractPropTypes<typeof modelCuttingProps>
export type ModelCuttingEmits = typeof modelCuttingEmits
