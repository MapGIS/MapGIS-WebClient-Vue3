import { reactive, toRefs, onUnmounted } from 'vue'
import type { SetupContext } from 'vue'
import type { SceneFreeRoamingProps, SceneFreeRoamingEmits } from './types'
import { useScene } from '@mapgis/webclient-vue3-cesium-hooks'
import roamingSpecificationImage from './images/autonomous-roaming-keyboard-demo.png'

export const useSceneFreeRoaming = (
  props: SceneFreeRoamingProps,
  emit: SetupContext<SceneFreeRoamingEmits>['emit']
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'props' and 'emit' variable starts being actually used in the future, please remove them.
  void props
  void emit

  const { zondy, viewer } = useScene()

  // 状态数据
  const state = reactive({
    // 是否开启碰撞检测
    enableCollisionDetection: false,
    // 移动步长
    moveStep: 0.3,
    // 旋转步长，单位为度
    rotateStep: 1,
    // 全屏漫游模式下鼠标灵敏度
    mouseSensitivity: 6,
    // 漫游操作说明图片
    roamingSpecificationImage,
    // 操作说明信息默认展开
    collapseActiveKey: ['1']
  })

  let sceneFreeRoamingTool = null

  onUnmounted(() => {
    clear()
  })

  function roamingParamasChange(value, key, isReload = false) {
    _setSceneFreeRoamingParam(key, value, isReload)
  }

  function onFullscreenRoaming() {
    if (!sceneFreeRoamingTool) {
      _createSceneFreeRoamingTool()
    }
    // 开启全屏
    sceneFreeRoamingTool.enableMouseLook = true
    sceneFreeRoamingTool.start()
  }

  function onNonFullscreenRoaming() {
    if (!sceneFreeRoamingTool) {
      _createSceneFreeRoamingTool()
    }
    sceneFreeRoamingTool.enableMouseLook = false
    sceneFreeRoamingTool.start()
  }

  function onStopRoaming() {
    if (sceneFreeRoamingTool) {
      sceneFreeRoamingTool.stop()
    }
  }

  function _createSceneFreeRoamingTool() {
    const { enableCollisionDetection, moveStep, rotateStep, mouseSensitivity } = state
    sceneFreeRoamingTool = new zondy.cesium.KeyboardCameraController(viewer, {
      // 是否开启鼠标控制，开启后进入全屏鼠标控制自动激活
      enableMouseLook: false,
      mouseSensitivity,
      // 是否开启动态移动步长，开启后将根据视角距离地面高度动态计算移动步长，moveStep参数将不再生效
      enableDynamicMoveStep: false,
      moveStep,
      rotateStep,
      enableCollisionDetection
    })
  }

  function _destroySceneFreeRoamingTool() {
    if (sceneFreeRoamingTool) {
      sceneFreeRoamingTool.stop()
      sceneFreeRoamingTool = null
    }
  }

  function _setSceneFreeRoamingParam(key, value, isReload) {
    if (sceneFreeRoamingTool) {
      sceneFreeRoamingTool[key] = value
      if (isReload) {
        sceneFreeRoamingTool.stop()
        sceneFreeRoamingTool.start()
      }
    }
  }

  function clear() {
    _destroySceneFreeRoamingTool()
  }

  return {
    ...toRefs(state),
    roamingParamasChange,
    onFullscreenRoaming,
    onNonFullscreenRoaming,
    onStopRoaming,
    clear
  }
}
