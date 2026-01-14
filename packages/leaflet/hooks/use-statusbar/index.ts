import { provide, inject, shallowRef } from 'vue'
import { throttle } from 'lodash-es'
import { useElement } from '../use-element'
import { ViewEventType } from '@mapgis/webclient-common'
export const useStatusbar = () => {
  // 创建响应式引用
  const statusbarHandlerRef = shallowRef(null)
  // 提前提供依赖注入
  provide('statusbarLeafletEventHandler', statusbarHandlerRef)

  // 获取地图视图元素相关信息
  const { statusbarClassName, getStatusbarElement } = useElement()
  // 如果地图视图里面创建了，那么在地图设置组件里面是可以直接操作的
  let handler = inject('statusbarLeafletEventHandler', null)
  let updatePositionThrottled
  let updateZoomThrottled
  // 经度
  let longitude
  // 纬度
  let latitude
  // 级别
  let zoom

  function createStatusbar(mapView, isProvide = true) {
    const leafletMap = _getLeafletMap(mapView)

    // 创建状态栏容器
    const statusbarContainer = document.createElement('div')
    statusbarContainer.className = statusbarClassName
    statusbarContainer.style.cssText = 'left:0px;right:0px'
    const span = window.document.createElement('span')
    statusbarContainer.appendChild(span)
    leafletMap.getContainer().parentElement.appendChild(statusbarContainer)

    updatePositionThrottled = throttle(e => {
      _updatePosition(mapView, e.mapPoint.coordinates)
    }, 1000 / 10)

    updateZoomThrottled = throttle(e => {
      _updateZoom(mapView, e.zoom)
    }, 1000 / 10)

    mapView.on(ViewEventType.pointerMove, updatePositionThrottled)
    mapView.on(ViewEventType.viewChange, updateZoomThrottled)
    /*
     * fix(31007): Vue3组件坐标拾取，在非经纬度坐标系下显示异常
     * 修改说明: 在innerViewCreated事件中鼠标未进入前显示视图中心点的位置信息
     * 版权所有: 武汉中地数码科技有限公司
     * 修改人: 杨琨 2026-1-14
     */
    mapView.on(ViewEventType.innerViewCreated, () => {
      // 鼠标未进入前显示视图中心点的位置信息
      const center = mapView.getCenter()
      _updatePosition(mapView, center.coordinates)
      _updateZoom(mapView, mapView.getZoom())
    })

    handler = { updatePositionThrottled, updateZoomThrottled }

    if (isProvide) {
      // 创建后就提供给子组件，目前仅在地图视图上提供给子组件起作用，因为场景设置组件不再有需要这个的子组件了，所以场景设置是false
      // 更新响应式引用的值
      statusbarHandlerRef.value = handler
    }
  }

  function destroyStatusbar(mapView) {
    const leafletMap = _getLeafletMap(mapView)
    const statusbarElement = getStatusbarElement(leafletMap)
    if (statusbarElement) {
      // 移除元素
      leafletMap.getContainer().parentElement.removeChild(statusbarElement)

      // 销毁事件
      if (handler) {
        mapView.off(ViewEventType.pointerMove, handler.updatePositionThrottled)
        mapView.off(ViewEventType.viewChange, handler.updateZoomThrottled)
      }
    }
  }

  function isStatusbarVisible(mapView) {
    const leafletMap = _getLeafletMap(mapView)
    return getStatusbarElement(leafletMap) != null
  }

  function _updatePosition(mapView, [lng, lat]) {
    longitude = lng.toFixed(4)
    latitude = lat.toFixed(4)

    _updateStatusbarText(mapView)
  }

  function _updateZoom(mapView, _zoom) {
    if (_zoom) {
      zoom = _zoom.toFixed(4)
      _updateStatusbarText(mapView)
    }
  }

  function _updateStatusbarText(mapView) {
    /*
     * fix(31007): Vue3组件坐标拾取，在非经纬度坐标系下显示异常
     * 修改说明: 参考一张图逻辑，若地图视图的坐标系是地理坐标系，则显示 经度: {经度}°，纬度: {纬度}°，级别: {级别}，若地图视图的坐标系是非地理坐标系，则显示 x: {x}°，y: {y}°，级别: {级别}
     * 版权所有: 武汉中地数码科技有限公司
     * 修改人: 杨琨 2026-1-14
     */
    let spanText
    if (mapView && mapView.spatialReference) {
      if (mapView.spatialReference.isGeographic) {
        spanText = `经度:${longitude}°，纬度:${latitude}°，级别: ${zoom}`
      } else {
        spanText = `x:${longitude}，y:${latitude}，级别: ${zoom}`
      }
    }

    const statusbarElement = getStatusbarElement(_getLeafletMap(mapView))

    if (statusbarElement) {
      statusbarElement.children[0].innerHTML = spanText
    }
  }

  function _getLeafletMap(mapView) {
    return mapView.getInnerView()
  }

  return { createStatusbar, destroyStatusbar, isStatusbarVisible }
}
