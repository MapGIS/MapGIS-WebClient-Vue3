import { inject } from 'vue'

export const useScene = () => {
  const zondy = inject('zondy', null)
  const Cesium = inject('Cesium', null)
  const viewer = inject('viewer', null)
  const sceneView = inject('sceneView', null)

  return { zondy, Cesium, viewer, sceneView }
}
