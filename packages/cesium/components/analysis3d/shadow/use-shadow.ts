import { reactive, toRefs, onMounted, onUnmounted, watch } from 'vue'
import type { SetupContext } from 'vue'
import type { ShadowProps, ShadowEmits } from './types'
import { useScene, useSceneState } from '@mapgis/client-vue-cesium-utils'
import dayjs from 'dayjs'

export const useShadow = (props: ShadowProps, emit: SetupContext<ShadowEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the and 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { zondy, Cesium, viewer } = useScene()
  const {} = useSceneState()

  // 状态数据
  const state = reactive({
    timeFlowSpeed: props.timeFlowSpeed,
    bottomHeight: props.bottomHeight,
    extrudeHeight: props.extrudeHeight,
    spacing: props.spacing,
    pointSize: props.pointSize,
    colorScheme: props.colorScheme,
    currentDate: '',
    startTime: '6:00:00',
    endTime: '18:00:00'
  })

  // 获取当前日期并格式化为 YYYY-MM-DD
  state.currentDate = dayjs().format('YYYY-MM-DD')

  // 当前的阴影分析对象
  let currentShadowRateAnalysis = null

  onMounted(() => {
    currentShadowRateAnalysis = _createAnalysis()
  })

  onUnmounted(() => {
    clear()
    // 清除天际线分析对象
    _destoryAnalysis()
  })

  function analysis() {
    // 备份和更新场景状态
    _backupAndUpdateSceneState()
  }

  function clear() {
    // 还原场景状态
    _restoreSceneState()
    // 清除分析内容
    if (currentShadowRateAnalysis) {
      currentShadowRateAnalysis.clear()
    }
  }

  /**
   * 创建分析对象
   * @returns 分析对象
   */
  function _createAnalysis() {
    const startTimeDate = new Date(`${state.currentDate} ${state.startTime}`)
    const endTimeDate = new Date(`${state.currentDate} ${state.endTime}`)

    const shadowRateAnalysis = new zondy.cesium.ShadowRateAnalysis(viewer, {
      startTime: Cesium.JulianDate.fromDate(startTimeDate),
      endTime: Cesium.JulianDate.fromDate(endTimeDate),
      spacing: state.spacing,
      pointSize: state.pointSize,
      minHeight: 10,
      maxHeight: 50
    })

    return shadowRateAnalysis
  }

  /**
   * 销毁分析对象
   */
  function _destoryAnalysis() {
    if (currentShadowRateAnalysis) {
      currentShadowRateAnalysis.destroy()
    }
  }

  /**
   * 备份和更新场景状态
   */
  function _backupAndUpdateSceneState() {}

  /**
   * 还原场景状态
   */
  function _restoreSceneState() {}

  return { ...toRefs(state), analysis, clear }
}
