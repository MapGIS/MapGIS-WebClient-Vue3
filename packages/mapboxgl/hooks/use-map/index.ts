import { inject, unref } from 'vue'

export const useMap = () => {
  const zondyRef = inject('zondy', null)
  const mapboxglRef = inject('mapboxgl', null)
  const mapboxglMapViewRef = inject('mapViewMapboxgl', null)
  const mapRef = inject('map', null)

  return {
    zondy: unref(zondyRef),
    mapboxgl: unref(mapboxglRef),
    mapViewMapboxgl: unref(mapboxglMapViewRef),
    map: unref(mapRef)
  }
}
