import { reactive, toRefs, onUnmounted } from 'vue'
import type { SetupContext } from 'vue'
import type { ModelHeightLimitedProps, ModelHeightLimitedEmits } from './types'

export const useModelHeightLimited = (
  props: ModelHeightLimitedProps,
  emit: SetupContext<ModelHeightLimitedEmits>['emit']
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  // 状态数据
  const state = reactive({
    height: props.height,
    limitedColor: props.limitedColor,
    polygonColor: props.polygonColor,
    outline: props.outline
  })

  onUnmounted(() => {
    clear()
  })

  function updateLayers() {}

  function analysis() {}

  function clear() {}

  return { ...toRefs(state), updateLayers, analysis, clear }
}
