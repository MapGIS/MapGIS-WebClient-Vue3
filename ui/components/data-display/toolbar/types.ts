import {} from '@mapgis/webclient-vue-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const toolbarProps = {
  /**
   * 大小 `small` 或者 `default`, 默认`default`
   */
  size: {
    type: String,
    default: 'default',
    validator(v) {
      return ['default', 'small'].includes(v)
    }
  },
  /**
   * 边界线，默认`true`
   */
  bordered: {
    type: Boolean,
    default: true
  }
}

export const toolbarEmits = {}

export type ToolbarProps = ExtractPropTypes<typeof toolbarProps>
export type ToolbarEmits = typeof toolbarEmits

export const toolbarTitleProps = {
  /**
   * 是否激活内距padding， 默认`true`
   */
  hasPadding: {
    type: Boolean,
    default: true
  }
}

export const toolbarTitleEmits = {}

export type ToolbarTitleProps = ExtractPropTypes<typeof toolbarTitleProps>
export type ToolbarTitleEmits = typeof toolbarTitleEmits

export const toolbarSpaceProps = {}

export const toolbarSpaceEmits = {}

export type ToolbarSpaceProps = ExtractPropTypes<typeof toolbarSpaceProps>
export type ToolbarSpaceEmits = typeof toolbarSpaceEmits

export const toolbarCommandProps = {
  /**
   * 标题
   */
  title: {
    type: String,
    required: true
  },
  /**
   * 图片内容  svg、base64、url、iconfont
   */
  icon: {
    type: String,
    required: false
  },
  /**
   * 激活状态，默认 false
   */
  active: {
    type: Boolean,
    default: false
  },
  /**
   * 禁用, 默认`false`
   */
  disabled: {
    type: Boolean,
    default: false
  },
  /**
   * 鼠标移入是否显示边框, 默认 false
   */
  hoverBordered: {
    type: Boolean,
    default: false
  },
  /**
   * 大小， 可选 'small', 'defalut', 'large'
   */
  size: {
    type: String,
    default: 'default',
    validator(v) {
      return ['small', 'default', 'large'].includes(v)
    }
  }
}

export const toolbarCommandEmits = { click: (e: Event) => e instanceof Event }

export type ToolbarCommandProps = ExtractPropTypes<typeof toolbarCommandProps>
export type ToolbarCommandEmits = typeof toolbarCommandEmits

export const toolbarCommandGroupProps = {
  /**
   * 是否删除第一个命令的左边距, 默认值 `true`
   */
  removeFirstCommandLeftMargin: {
    type: Boolean,
    default: true
  },
  /**
   * 是否删除最后一个命令的右边距, 默认值 `true`
   */
  removeLastCommandRightMargin: {
    type: Boolean,
    default: true
  }
}

export const toolbarCommandGroupEmits = {}

export type ToolbarCommandGroupProps = ExtractPropTypes<typeof toolbarCommandGroupProps>
export type ToolbarCommandGroupEmits = typeof toolbarCommandGroupEmits
