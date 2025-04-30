import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const toolbarProps = {
  /**
   * @description 大小
   */
  size: {
    type: String,
    default: 'default',
    validator(v) {
      return ['default', 'small'].includes(v)
    }
  },
  /**
   * @description 是否显示边框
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
   * @description 是否显示内边距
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
   * @description 标题
   */
  title: {
    type: String,
    required: true
  },
  /**
   * @description 图片，支持 SVG、Base64、URL、MapGIS Iconfont
   */
  icon: {
    type: String,
    required: false
  },
  /**
   * @description 是否激活
   */
  active: {
    type: Boolean,
    default: false
  },
  /**
   * @description 是否禁用
   */
  disabled: {
    type: Boolean,
    default: false
  },
  /**
   * @description 鼠标移入是否显示边框
   */
  hoverBordered: {
    type: Boolean,
    default: false
  },
  /**
   * @description 大小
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
   * @description 是否删除第一个命令的左边距
   */
  removeFirstCommandLeftMargin: {
    type: Boolean,
    default: true
  },
  /**
   * @description 是否删除最后一个命令的右边距
   */
  removeLastCommandRightMargin: {
    type: Boolean,
    default: true
  }
}

export const toolbarCommandGroupEmits = {}

export type ToolbarCommandGroupProps = ExtractPropTypes<typeof toolbarCommandGroupProps>
export type ToolbarCommandGroupEmits = typeof toolbarCommandGroupEmits
