import { isBoolean, isNumber, isString, isUndefined } from '@mapgis/webclient-vue-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const windowProps = {
  // 窗体方位
  // top-left | top-right | bottom-right | bottom-left |
  // top-center | bottom-center | center-right |  center-left | center-center
  anchor: {
    type: String,
    default: 'top-right'
  },
  // 水平偏移
  horizontalOffset: {
    type: Number,
    default: 0
  },
  // 垂直偏移
  verticalOffset: {
    type: Number,
    default: 0
  },
  // 是否展开
  expand: {
    type: Boolean,
    default: false
  },
  // 是否可拖拽
  dragable: {
    type: Boolean,
    default: true
  },
  // 显示标题
  title: { type: String, default: '' },
  // 显示图标
  icon: { type: String, required: false },
  // 是否显示
  visible: { type: Boolean, default: false },
  // 内容宽度
  width: { type: Number, required: false },
  // 内容高度
  height: { type: Number, required: false },
  // 内容最小宽度
  minWidth: { type: Number, required: false },
  // 内容最大宽度
  maxWidth: { type: Number, required: false },
  // 内容最小高度
  minHeight: { type: Number, required: false },
  // 内容最大高度
  maxHeight: { type: Number, required: false },
  // 相对于主视图顶的距离
  top: { type: Number },
  // 相对于主视图底的距离
  bottom: { type: Number },
  // 是否有收缩动作
  shrinkAction: { type: Boolean, default: true },
  // 是否有全屏动作
  fullScreenAction: { type: Boolean, default: true },
  // 是否有关闭动作
  closeAction: { type: Boolean, default: true },
  // 是否窗口范围内拖动
  dragRange: { type: Boolean, default: true },
  // 是否调整窗口大小
  resizable: { type: Boolean, default: true },
  // 是否全屏
  isFullScreen: { type: Boolean, default: false },
  // 是否有边距
  hasPadding: { type: Boolean, default: true },
  // 层级
  zIndex: { type: Number, default: 1 }
}

export const windowEmits = {
  'update:visible': (visible: boolean) => isBoolean(visible),
  resize: ({ width, height }: { width?: number; height?: number }) =>
    (isNumber(width) || isUndefined(width)) && (isNumber(height) || isUndefined(height)),
  'window-size': (size: string) => isString(size)
}

export type WindowProps = ExtractPropTypes<typeof windowProps>
export type WindowEmits = typeof windowEmits
