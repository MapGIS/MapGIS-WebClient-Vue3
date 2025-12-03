import { inject, unref } from 'vue'

export const useMap = () => {
  const zondyRef = inject('zondy', null)
  const LRef = inject('L', null)
  const leafletMapViewRef = inject('mapViewLeaflet', null)
  const mapRef = inject('map', null)

  return {
    zondy: unref(zondyRef),
    L: unref(LRef),
    mapViewLeaflet: unref(leafletMapViewRef),
    map: unref(mapRef)
  }
}
