import { createApp, h } from 'vue'
import type { Component } from 'vue'

type PopupPosition = {
  longitude: number
  latitude: number
  height?: number
}

type AnchorType =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'center-left'
  | 'center'
  | 'center-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right'

interface PopupOptions {
  anchor?: AnchorType
  offset?: [number, number]
  content: Component
  props?: Record<string, unknown>
}

interface PopupInstance {
  position: PopupPosition
  worldCoordinates
  options: PopupOptions
  element: HTMLElement
  app?: ReturnType<typeof createApp>
}

export class Popup {
  Cesium
  viewer
  position: PopupPosition
  instance: PopupInstance

  constructor(Cesium, viewer, position: PopupPosition, options: PopupOptions) {
    this.Cesium = Cesium
    this.viewer = viewer
    this.position = position

    const { element, app } = this.createPopup(options.content, {
      ...options.props,
      closePopup: this.closePopup.bind(this)
    })

    const worldCoordinates = this.Cesium.Cartesian3.fromDegrees(
      position.longitude,
      position.latitude,
      position.height || 0
    )

    this.instance = {
      position,
      worldCoordinates,
      options: {
        ...options
      },
      element,
      app
    }

    this.addPostRender()
  }

  //添加场景事件
  addPostRender() {
    this.viewer.scene.postRender.addEventListener(this.postRender, this)
  }

  postRender() {
    if (!this.instance.element || !this.instance.element.style) return

    try {
      const isVisible = this.checkVisible(this.instance.worldCoordinates)

      if (isVisible) {
        const style = this.calculatePosition(
          this.instance.worldCoordinates,
          this.instance.element,
          this.instance.options
        )
        Object.assign(this.instance.element.style, style)
      } else {
        this.instance.element.style.display = 'none'
      }
    } catch (error) {
      console.error('Popup update error:', error)
    }
  }

  // 关闭弹窗
  closePopup() {
    try {
      // 卸载Vue应用
      this.instance.app?.unmount()

      // 移除DOM元素
      if (this.instance.element.parentElement) {
        this.instance.element.parentElement.removeChild(this.instance.element)
      }

      // 移除事件监听
      this.viewer.scene.postRender.removeEventListener(this.postRender, this)
    } catch (error) {
      console.error('Popup destroy error:', error)
    }
  }

  destory() {
    this.closePopup()
  }

  /**
   * @description: 渲染弹窗组件并插入div中
   * @param {*} props 弹窗内容
   * @return {*}
   */
  createPopup(content, props) {
    const app = createApp({
      render() {
        return h(content, {
          ...props
        })
      }
    })

    const div = document.createElement('div')
    // 将弹窗元素添加到渲染cesium的容器中
    this.viewer.cesiumWidget.container.appendChild(div)

    // 将Popup组件挂载到父级div中，生成弹窗实例
    app.mount(div)

    return {
      element: div,
      app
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

    // 根据锚点类型计算原点
    switch (options.anchor) {
      case 'top-left':
        x = screenPos.x
        y = screenPos.y - rect.height
        break
      case 'top-right':
        x = screenPos.x - rect.width
        y = screenPos.y - rect.height
        break
      case 'center-left':
        x = screenPos.x
        y = screenPos.y - rect.height / 2
        break
      case 'center':
        x = screenPos.x - rect.width / 2
        y = screenPos.y - rect.height / 2
        break
      case 'center-right':
        x = screenPos.x - rect.width
        y = screenPos.y - rect.height / 2
        break
      case 'bottom-left':
        x = screenPos.x
        y = screenPos.y
        break
      case 'bottom-right':
        x = screenPos.x - rect.width
        y = screenPos.y
        break
      case 'bottom-center':
        x = screenPos.x - rect.width / 2
        y = screenPos.y
      default:
        // 'top-center'
        x = screenPos.x - rect.width / 2
        y = screenPos.y - rect.height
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
  }
}
