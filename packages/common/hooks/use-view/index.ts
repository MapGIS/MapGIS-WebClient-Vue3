import { computed, inject, watch, isRef, shallowReactive } from 'vue'
import type { EngineContext } from '@mapgis/webclient-vue3-common-utils'
import { EngineEnum } from '@mapgis/webclient-vue3-common-utils'
export const useView = () => {
  // 引擎公共
  const zondy = inject('zondy', null)
  const map = inject('map', null)
  const sceneView = inject('sceneView', null)
  const mapView = inject('mapView', null)

  // Cesium
  const Cesium = inject('Cesium', null)
  const viewer = inject('viewer', null)

  // MapboxGL
  const mapboxgl = inject('mapboxgl', null)

  // Leaflet
  const L = inject('L', null)

  // External外部直接provide，存在外部provide的直接用外部的，但是外部需要确保响应式的，否则可能无法更新
  const externalView = inject('view', null)
  const externalEngine = inject('engine', null)

  const view = computed(() => {
    if (externalView) {
      if (isRef(externalView)) {
        return externalView.value
      } else {
        return externalView
      }
    }

    if (sceneView) {
      if (isRef(sceneView)) {
        return sceneView.value
      } else {
        return sceneView
      }
    }

    if (mapView) {
      if (isRef(mapView)) {
        return mapView.value
      } else {
        return mapView
      }
    }

    return null
  })

  const engine = computed(() => {
    if (externalEngine) {
      if (isRef(externalEngine)) {
        return externalEngine.value
      } else {
        return externalEngine
      }
    }

    if (Cesium) {
      return EngineEnum.Cesium
    }

    if (mapboxgl) {
      return EngineEnum.MapboxGL
    }

    if (L) {
      return EngineEnum.Leaflet
    }

    return null
  })

  const viewMode = computed(() => (engine.value === EngineEnum.Cesium ? '3D' : '2D'))

  watch(
    () => view.value,
    newVal => {
      viewState.view = newVal
    }
  )

  watch(
    () => engine.value,
    newVal => {
      viewState.engine = newVal
    }
  )

  watch(
    () => viewMode.value,
    newVal => {
      viewState.viewMode = newVal
    }
  )

  // 视图状态
  const viewState = shallowReactive({
    view: view.value,
    engine: engine.value,
    engineContext: {
      cesium: {
        Cesium,
        viewer,
        sceneView: view.value
      },
      mapboxgl: {
        mapboxgl,
        mapView: view.value
      },
      leaflet: {
        L,
        mapView: view.value
      }
    } as EngineContext,
    viewMode: viewMode.value
  })

  function getViewContainer() {
    if (viewState.engine === EngineEnum.Cesium) {
      return viewer.container
    } else if (viewState.engine === EngineEnum.MapboxGL) {
      return mapView.getInnerView().getContainer()
    } else if (viewState.engine === EngineEnum.Leaflet) {
      return mapView.getInnerView().getContainer().parentElement
    }

    return null
  }

  return { zondy, map, viewState, getViewContainer }
}
