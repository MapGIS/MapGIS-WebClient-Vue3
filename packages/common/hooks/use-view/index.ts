import { inject } from 'vue'

export const useView = () => {
  /**
   * 在cesium环境中使用，传入sceneView
   * 在mapboxgl环境中使用，传入mapView
   */
  const view = inject('view', null)
  /**
   * map对象
   */
  const map = inject('map', null)

  return { view, map }
}
