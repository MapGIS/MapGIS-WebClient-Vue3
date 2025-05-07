import { provide, inject } from 'vue'
import { throttle } from 'lodash-es'
import { useElement } from '../use-element'

export const useStatusbar = () => {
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
      provide('statusbarEventHandler', handler)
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

  function destoryStatusbar(viewer) {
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
    _updateTimelineStyleOnDestoryed(viewer)
  }

  function isStatusbarVisible(viewer) {
    return getStatusbarElement(viewer) != null
  }

  function _updatePosition(Cesium, viewer, screenPos) {
    let cartesian
    if ('getCartesian3Position' in viewer) {
      cartesian = viewer.getCartesian3Position(screenPos)
    } else {
      cartesian = viewer.scene.pickPosition(screenPos)
      if (!cartesian) {
        // 通过默认的椭球体拾取经纬度坐标，高度不可参考
        cartesian = viewer.scene.camera.pickEllipsoid(screenPos)
      }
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
      const height = Math.max(viewer.scene.globe.getHeight(cartographic) || 0, cartographic.height).toFixed(0)

      const spanText = `经度:${longitude}°，纬度:${latitude}°， 海拔高度: ${height}米，相机高度:${cameraHeight}米`

      const statusbarElement = getStatusbarElement(viewer)

      if (statusbarElement) {
        statusbarElement.children[0].innerHTML = spanText
      }
    }
  }

  // 在创建后更新状态栏的样式，确保他们能够不重叠的显示在地图视图上
  function _updateStatusbarStyleOnCreated(viewer) {
    const statusbarElement = getStatusbarElement(viewer)
    const timelineElement = getTimelineElement(viewer)

    // 判断时间轴是否存在，如果存在则需要调整状态栏的位置
    if (timelineElement) {
      statusbarElement.style.bottom = '27px'
    }
  }

  // 在销毁后更新时间轴的样式
  function _updateTimelineStyleOnDestoryed(viewer) {
    const timelineElement = getTimelineElement(viewer)

    // 判断时间轴是否存在，如果存在则需要调整时间轴的位置
    if (timelineElement) {
      timelineElement.style.bottom = '0px'
    }
  }

  return { createStatusbar, destoryStatusbar, isStatusbarVisible }
}
