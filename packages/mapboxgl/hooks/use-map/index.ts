import { inject, unref } from 'vue'

export const useMap = () => {
  const zondyRef = inject('zondy', null)
  const mapboxglRef = inject('mapboxgl', null)
  const mapViewRef = inject('mapView', null)
  const mapRef = inject('map', null)

  return {
    zondy: unref(zondyRef),
    mapboxgl: unref(mapboxglRef),
    mapView: unref(mapViewRef),
    map: unref(mapRef)
  }
}
