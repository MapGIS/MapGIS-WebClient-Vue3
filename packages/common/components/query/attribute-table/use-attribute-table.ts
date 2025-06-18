import { onMounted, reactive, toRefs, watch } from 'vue'
import type { SetupContext } from 'vue'
import type { AttributeTableProps, AttributeTableEmits } from './types'

export const useAttributeTable = (props: AttributeTableProps, emit: SetupContext<AttributeTableEmits>['emit']) => {
  void props
  void emit

  const state = reactive({
    // 查询参数
    layerParams: null,
    // 当前激活的tab页
    activeTabKey: '',
    // 其他查询参数
    queryOtherOptions: props.queryOtherOptions
  })

  // 监听查询参数
  watch(
    () => props.layerParams,
    () => {
      _formatteLayerParams()
    }
  )

  onMounted(() => {
    _formatteLayerParams()
  })

  /**
   * 格式化layerParams参数
   */
  function _formatteLayerParams() {
    const { layerParams } = props
    if (layerParams instanceof Array) {
      state.layerParams = layerParams
    } else {
      state.layerParams = layerParams ? [layerParams] : null
    }
    if (state.layerParams) {
      state.activeTabKey = state.layerParams[0]?.layer?.id
    }
  }

  return {
    ...toRefs(state)
  }
}
