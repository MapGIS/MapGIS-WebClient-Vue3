import { inject } from 'vue'

export const useMap = () => {
  const zondy = inject('zondy', null)
  const L = inject('L', null)
  const mapView = inject('mapView', null)
  const map = inject('map', null)

  return { zondy, L, mapView, map }
}
