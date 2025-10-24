import { inject, unref } from 'vue'

export const useScene = () => {
  const zondyRef = inject('zondy', null)
  const CesiumRef = inject('Cesium', null)
  const viewerRef = inject('viewer', null)
  const sceneViewRef = inject('sceneView', null)
  const mapRef = inject('map', null)

  return {
    zondy: unref(zondyRef),
    Cesium: unref(CesiumRef),
    viewer: unref(viewerRef),
    sceneView: unref(sceneViewRef),
    map: unref(mapRef)
  }
}
