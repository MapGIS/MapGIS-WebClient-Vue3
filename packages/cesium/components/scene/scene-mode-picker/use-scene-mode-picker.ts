import { onMounted, onUnmounted } from 'vue'
import type { SetupContext } from 'vue'
import type { SceneModePickerProps, SceneModePickerEmits } from './types'
import { useScene } from '@mapgis/webclient-vue3-cesium-hooks'

export const useSceneModePicker = (props: SceneModePickerProps, emit: SetupContext<SceneModePickerEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'props' and 'emit' variable starts being actually used in the future, please remove them.
  void props
  void emit

  const { viewer, Cesium } = useScene()
  const { camera } = viewer

  // 容器ID
  const sceneModePickerContainerId = `cesium-scene-mode-picker-container-${('' + Math.random()).split('.')[1]}`
  // 场景切换控件
  let sceneModePicker
  // 初始坐标
  let cartesian

  onMounted(() => {
    _createSceneModePicker()
    _registerSceneChangeEvent()
  })

  onUnmounted(() => {
    _cleanupSceneChangeEvent()
    sceneModePicker = null
  })

  /**
   * 创建场景切换控件
   */
  function _createSceneModePicker() {
    if (!sceneModePicker) {
      sceneModePicker = new Cesium.SceneModePicker(sceneModePickerContainerId, viewer.scene)
      // 去掉切换动画效果，保持视图位置不变
      sceneModePicker.viewModel.duration = 0
    }
  }

  /**
   * 注册场景切换事件
   */
  function _registerSceneChangeEvent() {
    if (sceneModePicker) {
      // 监听切换成3D视图之前的事件
      sceneModePicker.viewModel.morphTo3D.beforeExecute.addEventListener(_setInitialValue)

      // 监听切换成3D视图之后的事件
      sceneModePicker.viewModel.morphTo3D.afterExecute.addEventListener(_resetViewer)

      // 监听切换成2D视图之前的事件
      sceneModePicker.viewModel.morphTo2D.beforeExecute.addEventListener(_setInitialValue)

      // 监听切换成2D视图之后的事件
      sceneModePicker.viewModel.morphTo2D.afterExecute.addEventListener(_resetViewer)

      // 监听切换成哥伦比亚视图之前的事件
      sceneModePicker.viewModel.morphToColumbusView.beforeExecute.addEventListener(_setInitialValue)

      // 监听切换成哥伦比亚视图之后的事件
      sceneModePicker.viewModel.morphToColumbusView.afterExecute.addEventListener(_resetViewer)
    }
  }

  /**
   * 清理场景切换事件
   */
  function _cleanupSceneChangeEvent() {
    if (sceneModePicker) {
      sceneModePicker.viewModel.morphTo3D.beforeExecute.removeEventListener(_setInitialValue)

      sceneModePicker.viewModel.morphTo3D.afterExecute.removeEventListener(_resetViewer)

      sceneModePicker.viewModel.morphTo2D.beforeExecute.removeEventListener(_setInitialValue)

      sceneModePicker.viewModel.morphTo2D.afterExecute.removeEventListener(_resetViewer)

      sceneModePicker.viewModel.morphToColumbusView.beforeExecute.removeEventListener(_setInitialValue)

      sceneModePicker.viewModel.morphToColumbusView.afterExecute.removeEventListener(_resetViewer)
    }
  }

  /**
   * 设置初始值，以便重置操作回到初始坐标
   */
  function _setInitialValue() {
    // 获取相机高度
    const cameraHeight = camera.positionCartographic.height
    // 获取视图中心
    const canvas = viewer.scene.canvas
    const centerX = canvas.width / 2
    const centerY = canvas.height / 2
    const centerScreenPos = new Cesium.Cartesian2(centerX, centerY)

    cartesian = viewer.scene.pickPosition(centerScreenPos)
    if (!cartesian) {
      // 通过默认的椭球体拾取经纬度坐标，高度不可参考
      cartesian = viewer.scene.camera.pickEllipsoid(centerScreenPos)
    }

    // 将相机高度应用到 cartesian 坐标
    if (cartesian) {
      const cartographic = Cesium.Cartographic.fromCartesian(cartesian)
      if (cartographic) {
        cartographic.height = cameraHeight
        cartesian = Cesium.Cartographic.toCartesian(cartographic)
      }
    }
  }

  // 重置视图
  function _resetViewer() {
    if (cartesian) {
      camera.setView({
        destination: cartesian
      })
    }
  }

  return { sceneModePickerContainerId }
}
