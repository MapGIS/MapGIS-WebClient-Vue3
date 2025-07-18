import type { ComponentInternalInstance } from 'vue'
import type { EngineContext } from '../types'
import type { AnchorType, PopupOptions, PopupPosition } from './popup'
import { MapPopup } from './popup'

export class LeafletMapPopup extends MapPopup {
  constructor(
    engineContext: EngineContext,
    position: PopupPosition,
    options: PopupOptions,
    parentComponentInstance: ComponentInternalInstance
  ) {
    super(position, options, parentComponentInstance)

    console.log(engineContext)
  }

  protected addPopup() {
    this.convertAnchor(this.instance.options.anchor)
  }

  protected removePopup() {}

  private convertAnchor(anchor: AnchorType): {
    anchor: [number, number]
    anchorOrigin: string
    anchorXUnits: string
    anchorYUnits: string
  } {
    switch (anchor) {
      case 'top-left':
        return { anchor: [0, 0], anchorOrigin: 'top-left', anchorXUnits: 'fraction', anchorYUnits: 'pixels' }
      case 'top-center':
        return { anchor: [0.5, 0], anchorOrigin: 'top-center', anchorXUnits: 'fraction', anchorYUnits: 'pixels' }
      case 'top-right':
        return { anchor: [1, 0], anchorOrigin: 'top-right', anchorXUnits: 'fraction', anchorYUnits: 'pixels' }
      case 'center-center':
        return { anchor: [0.5, 0.5], anchorOrigin: 'center-center', anchorXUnits: 'fraction', anchorYUnits: 'pixels' }
      case 'center-left':
        return { anchor: [0, 0.5], anchorOrigin: 'center-left', anchorXUnits: 'fraction', anchorYUnits: 'pixels' }
      case 'center-right':
        return { anchor: [1, 0.5], anchorOrigin: 'center-right', anchorXUnits: 'fraction', anchorYUnits: 'pixels' }
      case 'bottom-left':
        return { anchor: [0, 1], anchorOrigin: 'bottom-left', anchorXUnits: 'fraction', anchorYUnits: 'pixels' }
      case 'bottom-center':
        return { anchor: [0.5, 1], anchorOrigin: 'bottom-center', anchorXUnits: 'fraction', anchorYUnits: 'pixels' }
      case 'bottom-right':
        return { anchor: [1, 1], anchorOrigin: 'bottom-right', anchorXUnits: 'fraction', anchorYUnits: 'pixels' }
      default:
        return { anchor: [0.5, 0.5], anchorOrigin: 'center', anchorXUnits: 'fraction', anchorYUnits: 'pixels' }
    }
  }
}
