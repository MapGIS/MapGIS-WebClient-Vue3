import { inject } from 'vue'

export const useCommon = () => {
  const zondy = inject('zondy', null)
  const sceneView = inject('sceneView', null)
  const mapView = inject('mapView', null)
  const map = inject('map', null)

  return { zondy, sceneView, mapView, map }
}
