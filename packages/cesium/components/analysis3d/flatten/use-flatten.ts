import { reactive, toRefs, onUnmounted } from 'vue'
import type { SetupContext } from 'vue'
import type { FlattenProps, FlattenEmits } from './types'

export const useFlatten = (props: FlattenProps, emit: SetupContext<FlattenEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the emit' variable starts being actually used in the future, please remove them.
  void emit

  // 状态数据
  const state = reactive({
    flattenHeight: props.flattenHeight,
    flattenWithId: props.flattenWithId
  })

  onUnmounted(() => {
    clear()
  })

  function analysis() {}

  function clear() {}

  return { ...toRefs(state), analysis, clear }
}
