import { reactive, computed, inject, watch } from 'vue'
import { EngineEnum } from '@mapgis/webclient-vue3-common-utils'
export const useView = () => {
  // Cesium
  const zondy = inject('zondy', null)
  const Cesium = inject('Cesium', null)
  const sceneView = inject('sceneView', null)
  const map = inject('map', null)

  // MapboxGL
  const mapboxgl = inject('mapboxgl', null)
  const mapView = inject('mapView', null)

  // External外部直接provide，存在外部provide的直接用外部的，但是外部需要确保响应式的，否则可能无法更新
  const externalView = inject('view', null)
  const externalEngine = inject('engine', '')

  const view = computed(() => {
    if (externalView) {
      return externalView
    }

    if (sceneView) {
      return sceneView
    }

    if (mapView) {
      return mapView
    }

    return null
  })

  const engine = computed(() => {
    if (externalEngine) {
      return externalEngine
    }

    if (Cesium) {
      return EngineEnum.Cesium
    }

    if (mapboxgl) {
      return EngineEnum.MapboxGL
    }

    return null
  })

  const viewMode = computed(() => {
    if (engine.value === EngineEnum.Cesium) {
      return '3D'
    }

    return '2D'
  })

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
  const viewState = reactive({
    view: view.value,
    engine: engine.value,
    viewMode: viewMode.value
  })

  return { zondy, map, viewState }
}
