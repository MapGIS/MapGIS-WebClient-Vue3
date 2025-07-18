import type { ComponentInternalInstance } from 'vue'
import type { EngineContext } from '../types'
import type { AnchorType, PopupOptions, PopupPosition } from './popup'
import { MapPopup } from './popup'

export class MapboxGLMapPopup extends MapPopup {
  mapboxgl
  mglMap
  popup

  constructor(
    engineContext: EngineContext,
    position: PopupPosition,
    options: PopupOptions,
    parentComponentInstance: ComponentInternalInstance
  ) {
    super(position, options, parentComponentInstance)

    this.mapboxgl = engineContext.mapboxgl.mapboxgl
    this.mglMap = engineContext.mapboxgl.mapView.getInnerView()
  }

  protected addPopup() {
    this.popup = new this.mapboxgl.Popup({
      className: 'mapgis-custom-mapboxgl-popup',
      offset: this.instance.options.offset,
      anchor: this.convertAnchor(this.instance.options.anchor)
    })
      .setLngLat([this.instance.position.longitude, this.instance.position.latitude])
      .setDOMContent(this.instance.element)
      .addTo(this.mglMap)
  }

  protected removePopup() {
    if (this.popup) {
      this.popup.remove()
      this.popup = null
    }
  }

  private convertAnchor(anchor: AnchorType): string {
    switch (anchor) {
      case 'top-left':
        return 'top-left'
      case 'top-center':
        return 'top'
      case 'top-right':
        return 'top-right'
      case 'center-center':
        return 'center'
      case 'center-left':
        return 'left'
      case 'center-right':
        return 'right'
      case 'bottom-left':
        return 'bottom-left'
      case 'bottom-center':
        return 'bottom'
      case 'bottom-right':
        return 'bottom-right'
      default:
        return 'bottom'
    }
  }
}
