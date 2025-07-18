import type { ComponentInternalInstance } from 'vue'
import type { EngineContext } from '../types'
import type { PopupOptions, PopupPosition } from './popup'
import { MapPopup } from './popup'

export class CesiumMapPopup extends MapPopup {
  Cesium
  viewer
  worldCoordinates
  preWidth
  preHeight
  sizeValid = false

  constructor(
    engineContext: EngineContext,
    position: PopupPosition,
    options: PopupOptions,
    parentComponentInstance: ComponentInternalInstance
  ) {
    super(position, options, parentComponentInstance)

    this.Cesium = engineContext.cesium.Cesium
    this.viewer = engineContext.cesium.viewer

    this.worldCoordinates = this.Cesium.Cartesian3.fromDegrees(
      position.longitude,
      position.latitude,
      position.height || 0
    )

    this.addPostRender()
  }

  protected addPopup() {
    requestAnimationFrame(() => {
      // 强制 layout
      void this.instance.element
      // 将弹窗元素添加到渲染cesium的容器中
      this.viewer.cesiumWidget.container.appendChild(this.instance.element)
    })
  }

  protected removePopup() {
    // 移除事件监听
    this.viewer.scene.postRender.removeEventListener(this.postRender, this)
  }

  //添加场景事件
  addPostRender() {
    this.viewer.scene.postRender.addEventListener(this.postRender, this)
  }

  postRender() {
    if (!this.instance.element || !this.instance.element.style) return

    try {
      const isVisible = this.checkVisible(this.worldCoordinates)

      if (isVisible) {
        const style = this.calculatePosition(this.worldCoordinates, this.instance.element, this.instance.options)
        Object.assign(this.instance.element.style, style)
      } else {
        this.instance.element.style.display = 'none'
      }
    } catch (error) {
      console.error('Popup update error:', error)
    }
  }

  checkVisible(cartesian3) {
    try {
      // 新版 Cesium (>1.8) 方式
      const boundingSphere = new this.Cesium.BoundingSphere(cartesian3, 0)
      return this.viewer.scene.camera.computeVisibility(boundingSphere) === this.Cesium.Visibility.FULL
    } catch (e) {
      // 旧版兼容方式
      const occluder = new this.Cesium.EllipsoidalOccluder(this.Cesium.Ellipsoid.WGS84, this.viewer.camera.position)
      return occluder.isPointVisible(cartesian3)
    }
  }

  calculatePosition(cartesian3, element: HTMLElement | null, options: PopupOptions) {
    if (!element) return { position: 'absolute', left: '0px', top: '0px' }

    // 获取屏幕坐标（视口坐标系）
    const screenPos =
      this.Cesium.SceneTransforms.worldToDrawingBufferCoordinates(this.viewer.scene, cartesian3) ||
      new this.Cesium.Cartesian2(0, 0)

    // 读取元素实际尺寸
    const rect = element.getBoundingClientRect()
    let x = 0
    let y = 0

    if (this.sizeValid) {
      // 根据锚点类型计算原点
      switch (options.anchor) {
        case 'top-left':
          x = screenPos.x
          y = screenPos.y
          break
        case 'top-right':
          x = screenPos.x - rect.width
          y = screenPos.y
          break
        case 'center-left':
          x = screenPos.x
          y = screenPos.y - rect.height / 2
          break
        case 'center-center':
          x = screenPos.x - rect.width / 2
          y = screenPos.y - rect.height / 2
          break
        case 'center-right':
          x = screenPos.x - rect.width
          y = screenPos.y - rect.height / 2
          break
        case 'bottom-left':
          x = screenPos.x
          y = screenPos.y - rect.height
          break
        case 'bottom-right':
          x = screenPos.x - rect.width
          y = screenPos.y - rect.height
          break
        case 'bottom-center':
          x = screenPos.x - rect.width / 2
          y = screenPos.y - rect.height
          break
        default:
          // 'top-center'
          x = screenPos.x - rect.width / 2
          y = screenPos.y
      }

      // 叠加Offset偏移
      if (options.offset) {
        x += options.offset[0]
        y += options.offset[1]
      }

      // 返回CSS定位样式
      return {
        position: 'absolute',
        display: 'inline-block',
        left: `${x}px`,
        top: `${y}px`,
        zIndex: 1000
      }
    } else {
      if (!this.preWidth && !this.preHeight) {
        this.preWidth = rect.width
        this.preHeight = rect.height
      } else {
        if (Math.abs(this.preWidth - rect.width) < 5 && Math.abs(this.preHeight - rect.height) < 5) {
          this.sizeValid = true
        } else {
          this.preWidth = rect.width
          this.preHeight = rect.height
        }
      }

      return {
        position: 'absolute'
      }
    }
  }
}
