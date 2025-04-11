import { reactive, toRefs, onUnmounted } from 'vue'
import type { SetupContext } from 'vue'
import type { ElevationProfileProps, ElevationProfileEmits } from './types'

export const useElevationProfile = (
  props: ElevationProfileProps,
  emit: SetupContext<ElevationProfileEmits>['emit']
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the emit' variable starts being actually used in the future, please remove them.
  void emit

  // 状态数据
  const state = reactive({
    dataType: props.dataType,
    samplePrecision: props.samplePrecision,
    polylineGroundColor: props.polylineGroundColor,
    showPolygon: props.showPolygon,
    polygonHeight: props.polygonHeight,
    polygonColor: props.polygonColor,
    interactivePolylineColor: props.interactivePolylineColor,
    interactivePointColor: props.interactivePointColor,
    chartContainerId: props.chartContainerId,
    chartOptions: props.chartOptions,
    sampleSceneMostDetail: props.sampleSceneMostDetail
  })

  // 如果外部传入的2D图表显示样式为空，则创建一个默认的2D图表显示样式
  if (!state.chartOptions || Object.keys(state.chartOptions).length === 0) {
    // 初始化默认的2D图表显示样式
  }

  onUnmounted(() => {
    clear()
  })

  function analysis() {}

  function clear() {}

  return { ...toRefs(state), analysis, clear }
}
