import { inject } from 'vue'

export const useMap = () => {
  const zondy = inject('zondy', null)
  const Mapboxgl = inject('mapboxgl', null)
  const mapView = inject('mapView', null)
  const map = inject('map', null)

  return { zondy, Mapboxgl, mapView, map }
}
