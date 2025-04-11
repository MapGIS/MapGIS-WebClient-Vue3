import { reactive, toRefs, onUnmounted } from 'vue'
import type { SetupContext } from 'vue'
import type { SceneFreeRoamingProps, SceneFreeRoamingEmits } from './types'

export const useSceneFreeRoaming = (
  props: SceneFreeRoamingProps,
  emit: SetupContext<SceneFreeRoamingEmits>['emit']
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'props' and 'emit' variable starts being actually used in the future, please remove them.
  void props
  void emit

  // 状态数据
  const state = reactive({})

  onUnmounted(() => {
    clear()
  })

  function clear() {}

  return { ...toRefs(state), clear }
}
