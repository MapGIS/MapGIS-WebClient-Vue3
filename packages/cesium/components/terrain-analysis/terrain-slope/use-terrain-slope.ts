import { reactive, toRefs, onUnmounted } from 'vue'
import type { SetupContext } from 'vue'
import type { TerrainSlopeProps, TerrainSlopeEmits } from './types'

export const useTerrainSlope = (props: TerrainSlopeProps, emit: SetupContext<TerrainSlopeEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  // 状态数据
  const state = reactive({
    mode: props.mode,
    slopeColors: props.slopeColors,
    gradual: props.gradual,
    slopeArrowRepeat: props.slopeArrowRepeat
  })

  // 如果外部传入的坡度色表为空，则创建一个默认的坡度色表
  if (!state.slopeColors || state.slopeColors.length === 0) {
    // 初始化默认的坡度色表
  }

  onUnmounted(() => {
    clear()
  })

  function analysis() {}

  function clear() {}

  return { ...toRefs(state), analysis, clear }
}
