import { definePropType } from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export type CommandType = {
  title: string
  icon: string
  method: (command: CommandType) => void
}

export const commandCardProps = {
  /**
   * @description 标题
   */
  title: {
    type: String,
    default: ''
  },
  /**
   * @description 命令列表，形如[{title, icon, method}]，其中method是命令点击后执行的函数，参数是{title, icon, method}
   */
  commands: {
    type: definePropType<CommandType[]>(Array),
    default: () => []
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
  },
  /**
   * @description 是否有阴影
   */
  boxShadow: {
    type: Boolean,
    default: false
  },
  /**
   * @description 是否有边框
   */
  bordered: {
    type: Boolean,
    default: true
  },
  /**
   * @description 加载状态
   */
  loading: {
    type: Boolean,
    default: false
  }
}

export const commandCardEmits = {}

export type CommandCardProps = ExtractPropTypes<typeof commandCardProps>
export type CommandCardEmits = typeof commandCardEmits
