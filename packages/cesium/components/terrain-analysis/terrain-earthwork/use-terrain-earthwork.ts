import { reactive, toRefs, onUnmounted } from 'vue'
import type { SetupContext } from 'vue'
import type { TerrainEarthworkProps, TerrainEarthworkEmits } from './types'

export const useTerrainEarthwork = (
  props: TerrainEarthworkProps,
  emit: SetupContext<TerrainEarthworkEmits>['emit']
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  // 状态数据
  const state = reactive({
    dataType: props.dataType,
    xPaneNum: props.xPaneNum,
    yPaneNum: props.yPaneNum,
    height: props.height,
    cutColor: props.cutColor,
    fillColor: props.fillColor
  })

  onUnmounted(() => {
    clear()
  })

  function analysis() {}

  function clear() {}

  function refresh() {}

  return { ...toRefs(state), analysis, clear, refresh }
}
