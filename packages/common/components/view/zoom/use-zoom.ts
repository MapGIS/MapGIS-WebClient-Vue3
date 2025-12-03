import { reactive, toRefs } from 'vue'
import type { SetupContext } from 'vue'
import type { ZoomProps, ZoomEmits } from './types'
import { ZoomTypeEnum } from './types'
import { EngineEnum } from '@mapgis/webclient-vue3-common-utils'
import { useView } from '@mapgis/webclient-vue3-common-hooks'

export const useZoom = (props: ZoomProps, emit: SetupContext<ZoomEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { viewState } = useView()

  // 状态数据
  const state = reactive({
    // mapboxgl级别吸附配置是否已配置到引擎上
    mapboxglZoomSnapConfigured: false
  })

  // 缩放定时器
  let zoomTimer = null

  /**
   * 放大
   */
  function handleZoomIn() {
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
  function handleZoomOut() {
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
   * 连续放大
   */
  function handleContinueZoomIn() {
    zoomTimer = setInterval(() => handleZoomIn(), 50)
  }

  /**
   * 连续缩小
   */
  function handleContinueZoomOut() {
    zoomTimer = setInterval(() => handleZoomOut(), 50)
  }

  /**
   * 清除缩放定时器
   */
  function handleClearZoomTimer() {
    if (zoomTimer) {
      clearInterval(zoomTimer)
      zoomTimer = null
    }
  }

  /**
   * 引擎是cesium的zoom事件
   */
  function _cesiumZoom(zoomType: ZoomTypeEnum) {
    // 这里采用视线前后移动的方法来实现类似方法缩小的功能
    const position = viewState.engineContext.cesium.viewer.camera.position
    const cameraHeight =
      viewState.engineContext.cesium.viewer.scene.globe.ellipsoid.cartesianToCartographic(position).height

    const moveRate = cameraHeight / 20

    if (zoomType === ZoomTypeEnum.ZoomIn) {
      viewState.engineContext.cesium.viewer.camera.moveForward(moveRate)
    } else {
      viewState.engineContext.cesium.viewer.camera.moveBackward(moveRate)
    }

    // 下面的方法是传统的方法，但是在有视角的时候，单纯修改高度，视线会变化
    // const { heading, pitch, roll } = viewState.engineContext.cesium.viewer.camera

    // // 三维上缩放调整高度
    // viewState.view.flyTo({
    //   center: new zondy.geometry.Point({
    //     coordinates: [
    //       viewState.view.center.coordinates[0],
    //       viewState.view.center.coordinates[1],
    //       zoomType === ZoomTypeEnum.ZoomIn
    //         ? viewState.view.center.coordinates[2] / 2
    //         : viewState.view.center.coordinates[2] * 2
    //     ]
    //   }),
    //   orientation: {
    //     heading,
    //     pitch,
    //     roll
    //   }
    // })
  }

  /**
   * 引擎是mapboxgl的zoom事件
   */
  function _mapboxglZoom(zoomType: ZoomTypeEnum) {
    // 当前级别
    let zoom = viewState.view.zoom

    // 如果开启了级别吸附
    if (props.enableZoomSnap) {
      if (!state.mapboxglZoomSnapConfigured && viewState.engineContext.mapboxgl) {
        const mglMap = viewState.engineContext.mapboxgl.mapView.getInnerView()

        if (mglMap) {
          mglMap.scrollZoom.setWheelZoomRate(1)
          mglMap.scrollZoom.setZoomRate(1)
          mglMap.transform.resetZoomScale = false
        }

        state.mapboxglZoomSnapConfigured = true
      }

      zoom = Math.ceil(viewState.view.zoom)
    }

    _zoom(zoom, zoomType)
  }

  /**
   * 引擎是leaflet的zoom事件
   */
  function _leafletZoom(zoomType: ZoomTypeEnum) {
    _zoom(viewState.view.zoom, zoomType)
  }

  /**
   *  执行缩放
   */
  function _zoom(zoom, zoomType: ZoomTypeEnum) {
    viewState.view.goTo({
      center: viewState.view.center,
      zoom:
        zoomType === ZoomTypeEnum.ZoomIn
          ? Math.min(zoom + 1, viewState.view.maxZoom ?? 19)
          : Math.max(zoom - 1, viewState.view.minZoom ?? 0)
    })
  }

  return {
    ...toRefs(state),
    handleZoomIn,
    handleZoomOut,
    handleContinueZoomIn,
    handleContinueZoomOut,
    handleClearZoomTimer
  }
}
