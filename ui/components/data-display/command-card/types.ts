import { definePropType } from '@mapgis/webclient-vue-ui-utils'
import type { ExtractPropTypes } from 'vue'

export type CommandType = {
  title: string
  icon: string
  method: (command: CommandType) => void
}

export const commandCardProps = {
  /**
   * 标题
   */
  title: {
    type: String,
    default: ''
  },
  /**
   * 命令列表 [{title, icon, method}]
   */
  commands: {
    type: definePropType<CommandType[]>(Array),
    default: () => []
  },
  /**
   * 默认大小
   */
  size: {
    type: String,
    default: 'default',
    validator(v) {
      return ['small', 'default', 'large'].includes(v)
    }
  },
  /**
   * 盒子阴影
   */
  boxShadow: {
    type: Boolean,
    default: false
  },
  /**
   * 是否有边框
   */
  bordered: {
    type: Boolean,
    default: true
  },
  /**
   * 加载状态
   */
  loading: {
    type: Boolean,
    default: false
  }
}

export const commandCardEmits = {}

export type CommandCardProps = ExtractPropTypes<typeof commandCardProps>
export type CommandCardEmits = typeof commandCardEmits
