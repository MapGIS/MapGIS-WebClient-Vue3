import { inject, unref } from 'vue'

export const useScene = () => {
  const zondyRef = inject('zondy', null)
  const CesiumRef = inject('Cesium', null)
  const viewerRef = inject('viewer', null)
  const cesiumSceneViewRef = inject('sceneViewCesium', null)
  const mapRef = inject('map', null)

  return {
    zondy: unref(zondyRef),
    Cesium: unref(CesiumRef),
    viewer: unref(viewerRef),
    sceneViewCesium: unref(cesiumSceneViewRef),
    map: unref(mapRef)
  }
}
