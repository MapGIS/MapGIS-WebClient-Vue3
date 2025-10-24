import { inject, unref } from 'vue'

export const useMap = () => {
  const zondyRef = inject('zondy', null)
  const LRef = inject('L', null)
  const mapViewRef = inject('mapView', null)
  const mapRef = inject('map', null)

  return {
    zondy: unref(zondyRef),
    L: unref(LRef),
    mapView: unref(mapViewRef),
    map: unref(mapRef)
  }
}
