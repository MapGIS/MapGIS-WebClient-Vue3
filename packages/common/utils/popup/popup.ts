import { createApp, h } from 'vue'
import type { Component } from 'vue'

export type PopupPosition = {
  longitude: number
  latitude: number
  height?: number
}

export type AnchorType =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'center-left'
  | 'center'
  | 'center-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right'

export interface PopupOptions {
  anchor?: AnchorType
  offset?: [number, number]
  content: Component
  props?: Record<string, unknown>
}

export interface PopupInstance {
  position: PopupPosition
  options: PopupOptions
  element: HTMLElement
  app?: ReturnType<typeof createApp>
}

export abstract class MapPopup {
  instance: PopupInstance

  constructor(position: PopupPosition, options: PopupOptions) {
    const { element, app } = this.createPopup(options.content, {
      ...options.props,
      closePopup: this.closePopup.bind(this)
    })

    this.instance = {
      position,
      options,
      element,
      app
    }
  }

  // 打开弹窗
  public openPopup() {
    this.addPopup()
  }

  // 关闭弹窗
  public closePopup() {
    try {
      // 卸载Vue应用
      this.instance.app?.unmount()

      // 移除DOM元素
      if (this.instance.element.parentElement) {
        this.instance.element.parentElement.removeChild(this.instance.element)
      }

      this.removePopup()
    } catch (error) {
      console.error('Popup destroy error:', error)
    }
  }

  /**
   * @description: 渲染弹窗组件并插入div中
   * @param {*} props 弹窗内容
   * @return {*}
   */
  private createPopup(content, props) {
    const app = createApp({
      render() {
        return h(content, {
          ...props
        })
      }
    })

    const div = document.createElement('div')

    // 将Popup组件挂载到父级div中，生成弹窗实例
    app.mount(div)

    return {
      element: div,
      app
    }
  }

  protected abstract addPopup()
  protected abstract removePopup()
}
