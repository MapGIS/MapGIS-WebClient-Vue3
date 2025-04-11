import { reactive, toRefs, onUnmounted } from 'vue'
import type { SetupContext } from 'vue'
import type { TerrainIsolineProps, TerrainIsolineEmits } from './types'

export const useTerrainIsoline = (props: TerrainIsolineProps, emit: SetupContext<TerrainIsolineEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  // 状态数据
  const state = reactive({
    mode: props.mode,
    contourInterval: props.contourInterval,
    contourWidth: props.contourWidth,
    contourColor: props.contourColor,
    heightColors: props.heightColors
  })

  // 如果外部传入的等值面高程色表为空，则创建一个默认的等值面高程色表
  if (!state.heightColors || state.heightColors.length === 0) {
    // 初始化默认的等值面高程色表
  }

  onUnmounted(() => {
    clear()
  })

  function analysis() {}

  function clear() {}

  return { ...toRefs(state), analysis, clear }
}
