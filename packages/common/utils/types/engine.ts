export enum EngineEnum {
  MapboxGL = 'mapboxgl',
  Cesium = 'cesium',
  Leaflet = 'leaflet'
}

export type EngineType = 'leaflet' | 'cesium' | 'mapboxgl'

export interface EngineContext {
  cesium?: {
    Cesium
    viewer
    sceneView?
  }
  mapboxgl?: {
    mapboxgl
    mapView?
  }
  leaflet?: {
    L
    mapView?
  }
}
