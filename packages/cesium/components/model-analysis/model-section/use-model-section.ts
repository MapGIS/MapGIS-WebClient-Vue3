import { reactive, toRefs, onUnmounted } from 'vue'
import type { SetupContext } from 'vue'
import type { ModelSectionProps, ModelSectionEmits } from './types'

export const useModelSection = (props: ModelSectionProps, emit: SetupContext<ModelSectionEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'props' and 'emit' variable starts being actually used in the future, please remove them.
  void props
  void emit

  // 状态数据
  const state = reactive({})

  onUnmounted(() => {
    clear()
  })

  function updateLayers() {}

  function analysis() {}

  function clear() {}

  return { ...toRefs(state), updateLayers, analysis, clear }
}
