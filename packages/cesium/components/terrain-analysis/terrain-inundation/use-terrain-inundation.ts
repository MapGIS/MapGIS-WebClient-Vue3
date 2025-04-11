import { reactive, toRefs, onUnmounted } from 'vue'
import type { SetupContext } from 'vue'
import type { TerrainInundationProps, TerrainInundationEmits } from './types'

export const useTerrainInundation = (
  props: TerrainInundationProps,
  emit: SetupContext<TerrainInundationEmits>['emit']
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  // 状态数据
  const state = reactive({
    minHeight: props.minHeight,
    maxHeight: props.maxHeight,
    floodSpeed: props.floodSpeed,
    waterColor: props.waterColor,
    sunShiny: props.sunShiny,
    flowSpeed: props.flowSpeed,
    rippleSize: props.rippleSize,
    polygonVisible: props.polygonVisible
  })

  onUnmounted(() => {
    clear()
  })

  function analysis() {}

  function clear() {}

  function refresh() {}

  return { ...toRefs(state), analysis, clear, refresh }
}
