import type { ComponentInternalInstance } from 'vue'
import type { EngineContext } from '../types'
import type { PopupOptions, PopupPosition } from './popup'
import { MapPopup } from './popup'

export class LeafletMapPopup extends MapPopup {
  L
  map
  popup

  constructor(
    engineContext: EngineContext,
    position: PopupPosition,
    options: PopupOptions,
    parentComponentInstance: ComponentInternalInstance
  ) {
    super(position, options, parentComponentInstance)

    this.L = engineContext.leaflet.L
    this.map = engineContext.leaflet.mapView.getInnerView()
  }

  protected addPopup() {
    this.popup = this.L.popup({
      className: 'mapgis-custom-leaflet-popup',
      offset: this.L.point(this.instance.options.offset[0], this.instance.options.offset[1])
    })
      .setLatLng([this.instance.position.latitude, this.instance.position.longitude])
      .setContent(this.instance.element)
      .addTo(this.map)
  }

  protected removePopup() {
    if (this.popup) {
      this.popup.remove()
      this.popup = null
    }
  }
}
