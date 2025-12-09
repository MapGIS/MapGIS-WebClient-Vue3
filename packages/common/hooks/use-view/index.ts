import { computed, inject, watch, shallowReactive, unref } from 'vue'
import { EngineEnum } from '@mapgis/webclient-vue3-common-utils'
export const useView = () => {
  // 引擎公共
  const zondyRef = inject('zondy', null)
  const mapRef = inject('map', null)
  const cesiumSceneViewRef = inject('sceneViewCesium', null)
  const mapboxglMapViewRef = inject('mapViewMapboxgl', null)
  const leafletMapViewRef = inject('mapViewLeaflet', null)

  // Cesium
  const CesiumRef = inject('Cesium', null)
  const viewerRef = inject('viewer', null)

  // MapboxGL
  const mapboxglRef = inject('mapboxgl', null)

  // Leaflet
  const LRef = inject('L', null)

  // External外部直接provide，存在外部provide的直接用外部的，但是外部需要确保响应式的，否则可能无法更新
  const externalViewRef = inject('view', null)
  const externalEngineRef = inject('engine', null)

  const view = computed(() => {
    if (externalViewRef) {
      return unref(externalViewRef)
    }

    if (cesiumSceneViewRef) {
      return unref(cesiumSceneViewRef)
    }

    if (mapboxglMapViewRef) {
      return unref(mapboxglMapViewRef)
    }

    if (leafletMapViewRef) {
      return unref(leafletMapViewRef)
    }

    return null
  })

  const engine = computed(() => {
    if (externalEngineRef) {
      return unref(externalEngineRef)
    }

    if (CesiumRef) {
      return EngineEnum.Cesium
    }

    if (mapboxglRef) {
      return EngineEnum.MapboxGL
    }

    if (LRef) {
      return EngineEnum.Leaflet
    }

    return null
  })

  const viewMode = computed(() => (engine.value === EngineEnum.Cesium ? '3D' : '2D'))

  const engineContext = computed(() => ({
    cesium: {
      Cesium: unref(CesiumRef),
      viewer: unref(viewerRef),
      sceneView: view.value
    },
    mapboxgl: {
      mapboxgl: unref(mapboxglRef),
      mapView: view.value
    },
    leaflet: {
      L: unref(LRef),
      mapView: view.value
    }
  }))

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

  watch(
    () => engineContext.value,
    newVal => {
      viewState.engineContext = newVal
    }
  )

  // 视图状态
  const viewState = shallowReactive({
    view: view.value,
    engine: engine.value,
    engineContext: engineContext.value,
    viewMode: viewMode.value
  })

  function getViewContainer() {
    if (viewState.engine === EngineEnum.Cesium) {
      return unref(viewerRef).container
    } else if (viewState.engine === EngineEnum.MapboxGL) {
      return viewState.view.getInnerView().getContainer()
    } else if (viewState.engine === EngineEnum.Leaflet) {
      return viewState.view.getInnerView().getContainer().parentElement
    }

    return null
  }

  return { zondy: unref(zondyRef), map: unref(mapRef), viewState, getViewContainer }
}
