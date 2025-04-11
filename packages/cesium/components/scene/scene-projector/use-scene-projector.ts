import { reactive, toRefs, onUnmounted } from 'vue'
import type { SetupContext } from 'vue'
import type { SceneProjectorProps, SceneProjectorEmits } from './types'

export const useSceneProjector = (props: SceneProjectorProps, emit: SetupContext<SceneProjectorEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  // 状态数据
  const state = reactive({
    projectors: props.projectors,
    currentSelectedLayerId: props.defaultSelectedLayerId,
    maxProjectors: props.maxProjectors,
    disabledImageUrlInput: props.disabledImageUrlInput,
    modelUrl: props.modelUrl,
    modelScale: props.modelScale,
    modelOffset: props.modelOffset
  })

  onUnmounted(() => {
    clear()
  })

  function getProjectors() {
    return state.projectors
  }

  function getCurrentSelectedLayerId() {
    return state.currentSelectedLayerId
  }

  function clear() {}

  return { ...toRefs(state), getProjectors, getCurrentSelectedLayerId, clear }
}
