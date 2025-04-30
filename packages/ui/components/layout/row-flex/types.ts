import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const rowFlexProps = {
  /**
   * @description 布局类型，"horizontal", "vertical", 默认'horizontal'
   */
  type: {
    type: String,
    default: 'horizontal',
    validator(value) {
      return ['horizontal', 'vertical'].includes(value)
    }
  },
  /**
   * @description 垂直对齐方式，只对水平布局有效，"top", "middle", "bottom", 默认'middle'
   */
  align: {
    type: String,
    default: 'middle',
    validator(value) {
      return ['top', 'middle', 'bottom'].includes(value)
    }
  },
  /**
   * @description 水平排列方式，只对水平布局有效，并且只有关闭栅格才有效，"start", "end", "center", "space-between", "space-around", 默认'start'
   */
  justify: {
    type: String,
    default: 'start',
    validator(value) {
      return ['start', 'end', 'center', 'space-between', 'space-around'].includes(value)
    }
  },
  /**
   * @description gutter 栅格间隔，只对水平布局有效(px)， 默认0
   */
  gutter: {
    type: [Array, Number],
    default: 0
  },
  /**
   * @description 文本和内容栅格占位格数，默认[5, 19]，传入 [undefined, undefined]表示关闭栅格
   */
  span: {
    type: Array,
    default: () => [5, 19]
  },
  /**
   * @description 是否显示冒号，只对水平布局有效， 默认`true`
   */
  colon: {
    type: Boolean,
    default: true
  },
  /**
   * @description 标题，同 label
   */
  title: {
    type: String
  },
  /**
   * @description 标签文本
   */
  label: {
    type: String
  },
  /**
   * @description 标题宽度，如果激活了该宽度，则 type = 'vertical'时无效
   */
  labelWidth: {
    type: Number
  },
  /**
   * @description 标题对齐方向， "left", "center", "right", 默认'left'
   */
  labelAlign: {
    type: String,
    default: 'left',
    validator(value) {
      return ['left', 'center', 'right'].includes(value)
    }
  },
  /**
   * @description 内容对齐方向， "left", "center", "right", 默认'left'
   */
  contentAlign: {
    type: String,
    default: 'left',
    validator(value) {
      return ['left', 'center', 'right'].includes(value)
    }
  }
}

export const rowFlexEmits = {}

export type RowFlexProps = ExtractPropTypes<typeof rowFlexProps>
export type RowFlexEmits = typeof rowFlexEmits
