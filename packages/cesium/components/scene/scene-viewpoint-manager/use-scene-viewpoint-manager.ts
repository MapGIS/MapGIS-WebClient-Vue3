import { reactive, toRefs, onUnmounted } from 'vue'
import type { SetupContext } from 'vue'
import type { SceneViewpointManagerProps, SceneViewpointManagerEmits } from './types'

export const useSceneViewpointManager = (
  props: SceneViewpointManagerProps,
  emit: SetupContext<SceneViewpointManagerEmits>['emit']
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  // 状态数据
  const state = reactive({
    groupCommands: props.groupCommands,
    commands: props.commands,
    viewpoints: props.viewpoints
  })

  onUnmounted(() => {
    clear()
  })

  function getViewpoints() {}

  function clear() {}

  return { ...toRefs(state), getViewpoints, clear }
}
