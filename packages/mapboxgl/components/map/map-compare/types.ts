import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes, PropType } from 'vue'

export enum ModeEnum {
  vertical = 'vertical',
  horizontal = 'horizontal'
}

export type ModeType = 'vertical' | 'horizontal'

export const mapCompareProps = {
  /**
   * @description 参与卷帘图层的id集合
   */
  checkedLayerIds: {
    type: Array<String>
  },
  /**
   * @description 卷帘模式
   */
  mode: {
    type: String as PropType<ModeType>,
    default: ModeEnum.vertical
  },
  /**
   * @description 屏蔽方向,值为1和2,当卷帘模式为'vertical'(左右结构)时,1表示屏蔽左侧,2表示屏蔽右侧;当卷帘模式为'horizontal'(上下结构)时,1表示屏蔽上侧,2表示屏蔽下侧
   */
  direction: {
    type: Number,
    default: 1
  }
}

export const mapCompareEmits = {}

export type MapCompareProps = ExtractPropTypes<typeof mapCompareProps>
export type MapCompareEmits = typeof mapCompareEmits
