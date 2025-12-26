import { provide, inject, shallowRef } from 'vue'
import { throttle } from 'lodash-es'
import { useElement } from '../use-element'

export const useStatusbar = () => {
  // 创建响应式引用
  const statusbarHandlerRef = shallowRef(null)
  // 提前提供依赖注入
  provide('statusbarEventHandler', statusbarHandlerRef)

  // 获取场景视图元素相关信息
  const { statusbarClassName, getStatusbarElement, getTimelineElement } = useElement()
  // 如果场景视图里面创建了，那么在场景设置组件里面是可以直接操作的
  let handler = inject('statusbarEventHandler', null)
  // 上一次屏幕的位置
  let lastScreenPos

  function createStatusbar(Cesium, viewer, isProvide = true) {
    // 创建状态栏容器
    const statusbarContainer = document.createElement('div')
    statusbarContainer.className = statusbarClassName
    statusbarContainer.style.cssText = 'left:0px;right:0px'
    const span = window.document.createElement('span')
    statusbarContainer.appendChild(span)
    viewer.container.appendChild(statusbarContainer)

    handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas)

    if (isProvide) {
      // 创建后就提供给子组件，目前仅在地图视图上提供给子组件起作用，因为场景设置组件不再有需要这个的子组件了，所以场景设置是false
      // 更新响应式引用的值
      statusbarHandlerRef.value = handler
    }

    // 节流更新函数
    const updateInfoThrottled = throttle(position => {
      _updatePosition(Cesium, viewer, position)
    }, 1000 / 10)

    handler.setInputAction(movement => {
      updateInfoThrottled(movement.endPosition)
      lastScreenPos = movement.endPosition
    }, Cesium.ScreenSpaceEventType.MOUSE_MOVE)

    handler.setInputAction(() => {
      updateInfoThrottled(lastScreenPos)
    }, Cesium.ScreenSpaceEventType.WHEEL)

    // 鼠标未进入前显示视图中心点的位置信息
    const canvas = viewer.scene.canvas
    const centerX = canvas.width / 2
    const centerY = canvas.height / 2
    const centerScreenPos = new Cesium.Cartesian3(centerX, centerY, 0)
    _updatePosition(Cesium, viewer, centerScreenPos)

    // 在创建后更新状态栏的样式
    _updateStatusbarStyleOnCreated(viewer)
  }

  function destroyStatusbar(viewer) {
    const { container } = viewer
    const statusbarElement = getStatusbarElement(viewer)
    if (statusbarElement) {
      // 移除元素
      container.removeChild(statusbarElement)

      // 销毁事件
      if (handler) {
        handler.destroy()
        handler = null
      }
    }

    // 在销毁后更新时间轴的样式
    _updateTimelineStyleOndestroyed(viewer)
  }

  function isStatusbarVisible(viewer) {
    return getStatusbarElement(viewer) != null
  }

  function _updatePosition(Cesium, viewer, screenPos) {
    let cartesian
    if ('getCartesian3Position' in viewer) {
      cartesian = viewer.getCartesian3Position(screenPos)
    }

    const ellipsoid = viewer.scene.globe.ellipsoid
    const { camera } = viewer
    if (cartesian) {
      const cartographic = ellipsoid.cartesianToCartographic(cartesian)
      if (!cartographic) {
        return
      }
      const longitude = Cesium.Math.toDegrees(cartographic.longitude).toFixed(4)
      const latitude = Cesium.Math.toDegrees(cartographic.latitude).toFixed(4)
      const cameraHeight = Math.ceil(camera.positionCartographic.height).toFixed(0)

      // fix(30623):【状态栏】状态栏无法正确显示海拔高度0以下的值
      // 修改说明：在getCartesian3Position已考虑了拾取不到点的情况，这里无需再去获取地表对应的高度值，直接cartographic.height就可以
      // 修改人：龚跃健，2025-12-23
      const height = cartographic.height.toFixed(0)

      const spanText = `经度:${longitude}°，纬度:${latitude}°，海拔高度: ${height}米，相机高度:${cameraHeight}米`

      const statusbarElement = getStatusbarElement(viewer)

      if (statusbarElement) {
        statusbarElement.children[0].innerHTML = spanText
      }
    }
  }

  // 在创建后更新状态栏的样式，确保他们能够不重叠的显示在地图视图上
  function _updateStatusbarStyleOnCreated(viewer) {
    const timelineElement = getTimelineElement(viewer)

    // 判断时间轴是否存在，如果存在则需要调整时间轴的位置，确保状态栏一直在下面
    if (timelineElement) {
      timelineElement.style.bottom = '30px'
    }
  }

  // 在销毁后更新时间轴的样式
  function _updateTimelineStyleOndestroyed(viewer) {
    const timelineElement = getTimelineElement(viewer)

    // 判断时间轴是否存在，如果存在则需要调整时间轴的位置
    if (timelineElement) {
      timelineElement.style.bottom = '0px'
    }
  }

  return { createStatusbar, destroyStatusbar, isStatusbarVisible }
}
