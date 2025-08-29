import { reactive, onMounted, toRefs } from 'vue'
import type { SetupContext } from 'vue'
import type { ZoomProps, ZoomEmits } from './types'
import { ZoomTypeEnum } from './types'
import { EngineEnum } from '@mapgis/webclient-vue3-common-utils'
import { useView } from '@mapgis/webclient-vue3-common-hooks'

export const useZoom = (props: ZoomProps, emit: SetupContext<ZoomEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'props' and 'emit' variable starts being actually used in the future, please remove them.
  void props
  void emit

  const { viewState } = useView()

  // 状态数据
  const state = reactive({
    currentZoom: 0,
    minZoom: 0,
    maxZoom: 16
  })

  // 初始缩放级别
  let initialZoom
  // 初始视图中心
  let initialCenter
  // 初始范围
  let initialExtent
  // 是否第一次缩放
  let isFirstZoom = true

  /**
   * 设置初始值
   */
  onMounted(() => _initResetValue())

  /**
   * 放大
   */
  function onZoomIn() {
    switch (viewState.engine) {
      case EngineEnum.Cesium:
        _cesiumZoom(ZoomTypeEnum.ZoomIn)
        break
      case EngineEnum.MapboxGL:
        _mapboxglZoom(ZoomTypeEnum.ZoomIn)
        break
      case EngineEnum.Leaflet:
        _leafletZoom(ZoomTypeEnum.ZoomIn)
        break
    }
  }

  /**
   * 缩小
   */
  function onZoomOut() {
    switch (viewState.engine) {
      case EngineEnum.Cesium:
        _cesiumZoom(ZoomTypeEnum.ZoomOut)
        break
      case EngineEnum.MapboxGL:
        _mapboxglZoom(ZoomTypeEnum.ZoomOut)
        break
      case EngineEnum.Leaflet:
        _leafletZoom(ZoomTypeEnum.ZoomOut)
        break
    }
  }

  /**
   * 重置
   */
  function onZoomReset() {
    switch (viewState.engine) {
      case EngineEnum.Cesium:
        _cesiumZoom(ZoomTypeEnum.ZoomReset)
        break
      case EngineEnum.MapboxGL:
        _mapboxglZoom(ZoomTypeEnum.ZoomReset)
        break
      case EngineEnum.Leaflet:
        _leafletZoom(ZoomTypeEnum.ZoomReset)
        break
    }
  }

  /**
   * 引擎是cesium的zoom事件
   */
  function _cesiumZoom(zoomType: ZoomTypeEnum) {
    _handleZoom(zoomType)
  }

  /**
   * 引擎是mapboxgl的zoom事件
   */
  function _mapboxglZoom(zoomType: ZoomTypeEnum) {
    _handleZoom(zoomType)
  }

  /**
   * 引擎是leaflet的zoom事件
   */
  function _leafletZoom(zoomType: ZoomTypeEnum) {
    _handleZoom(zoomType)
  }

  /**
   *  执行缩放
   */
  function _handleZoom(zoomType: ZoomTypeEnum) {
    switch (zoomType) {
      case ZoomTypeEnum.ZoomIn:
        state.currentZoom = Math.min(state.currentZoom + 1, state.maxZoom)
        _setZoom()
        break
      case ZoomTypeEnum.ZoomOut:
        state.currentZoom = Math.max(state.currentZoom - 1, state.minZoom)
        _setZoom()
        break
      case ZoomTypeEnum.ZoomReset:
        _resetZoom()
      default:
        break
    }
  }

  /**
   * 设置缩放级别, 这里不能用watch监听currentZoom，因为初始化的时候也会触发，会造成逻辑混乱
   */
  function _setZoom() {
    isFirstZoom = false
    viewState.view.setZoom(state.currentZoom)
  }

  /**
   * 重置事件，回到初始值位置
   */
  function _resetZoom() {
    isFirstZoom = false
    state.currentZoom = initialZoom
    viewState.view.goTo({ center: initialCenter, zoom: initialZoom, target: initialExtent })
  }

  /**
   * 设置初始值，以便重置操作回到初始值
   */
  function _setInitialValue() {
    initialZoom = viewState.view.zoom
    initialCenter = viewState.view.center
    initialExtent = viewState.view.extent
    state.currentZoom = initialZoom
    state.maxZoom = viewState.view.maxZoom ?? 20
    state.minZoom = viewState.view.minZoom ?? 0
  }

  /**
   * 设置初始值
   * 这里需要调用两次_setInitialValue的原因是
   * 1. 如果场景视图初始化有flyTo这样的动画，需要监听view-change,不然拿不到flyto之后的初始值
   * 2. 如果视图先加载好了，再打开的zoom组件，view-change监听不到，需要直接调用一次
   */
  function _initResetValue() {
    _setInitialValue()

    viewState.view.once('view-change', () => {
      if (isFirstZoom) {
        _setInitialValue()
      }
    })
  }

  return { ...toRefs(state), onZoomIn, onZoomOut, onZoomReset }
}
