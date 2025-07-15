import type { EngineContext } from '../types'
import type { AnchorType, PopupOptions, PopupPosition } from './popup'
import { MapPopup } from './popup'

export class MapboxGLMapPopup extends MapPopup {
  mapboxgl
  mglMap
  popup

  constructor(engineContext: EngineContext, position: PopupPosition, options: PopupOptions) {
    super(position, options)

    this.mapboxgl = engineContext.mapboxgl.mapboxgl
    this.mglMap = engineContext.mapboxgl.mapView.getInnerView()
  }

  protected addPopup() {
    this.popup = new this.mapboxgl.Popup({
      offset: this.instance.options.offset,
      anchor: this.convertAnchor(this.instance.options.anchor)
    })
      .setLngLat([this.instance.position.longitude, this.instance.position.latitude])
      .setDOMContent(this.instance.element)
      .addTo(this.mglMap)
    this.popup.open()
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
        return 'top-center'
      case 'top-right':
        return 'top-right'
      case 'center':
        return 'center'
      case 'center-left':
        return 'center-left'
      case 'center-right':
        return 'center-right'
      case 'bottom-left':
        return 'bottom-left'
      case 'bottom-center':
        return 'bottom-center'
      case 'bottom-right':
        return 'bottom-right'
      default:
        return 'center'
    }
  }
}
