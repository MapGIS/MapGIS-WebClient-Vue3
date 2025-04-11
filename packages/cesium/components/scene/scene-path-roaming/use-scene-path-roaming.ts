import { reactive, toRefs, onUnmounted } from 'vue'
import type { SetupContext } from 'vue'
import type { ScenePathRoamingProps, ScenePathRoamingEmits } from './types'

export const useScenePathRoaming = (
  props: ScenePathRoamingProps,
  emit: SetupContext<ScenePathRoamingEmits>['emit']
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  // 状态数据
  const state = reactive({
    commands: props.commands,
    paths: props.paths,
    models: props.models
  })

  // 如果外部传入的模型为空，则创建一个默认的模型列表
  if (!state.models || state.models.length === 0) {
    // 初始化默认的模型列表
  }

  onUnmounted(() => {
    clear()
  })

  function getPaths() {
    return state.paths
  }

  function clear() {}

  return { ...toRefs(state), getPaths, clear }
}
