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
      offset: this.L.point(
        this.instance.options.offset[0],
        // 弹窗底部的三角形尖角有10像素的高度，这个高度未被leaflet计算进offset中，导致弹窗底部的三角形尖角与marker图标重叠
        // 偏移值需要加上弹窗底部的三角形尖角的10像素
        this.instance.options.offset[1] >= 0
          ? this.instance.options.offset[1] + 10
          : this.instance.options.offset[1] - 10
      )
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
