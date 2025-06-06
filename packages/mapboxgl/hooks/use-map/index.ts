import { inject } from 'vue'

export const useMap = () => {
  const zondy = inject('zondy', null)
  const mapboxgl = inject('mapboxgl', null)
  const mapView = inject('mapView', null)
  const map = inject('map', null)

  return { zondy, mapboxgl, mapView, map }
}
