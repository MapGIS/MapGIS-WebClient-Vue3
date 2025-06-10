import { reactive, toRefs, watch } from 'vue'
import type { SetupContext } from 'vue'
import type { LayerManagerSearchProps, LayerManagerSearchEmits } from '../types'

export const useLayerManagerSearch = (
  props: LayerManagerSearchProps,
  emit: SetupContext<LayerManagerSearchEmits>['emit']
) => {
  // 状态数据
  const state = reactive({
    placeholder: props.placeholder,
    value: props.value
  })

  // 监听搜索内容的变化
  watch(
    () => state.value,
    () => {
      // 发送搜索内容改变事件
      emit('searchChanged', {
        searchValue: state.value
      })
    }
  )

  return { ...toRefs(state) }
}
