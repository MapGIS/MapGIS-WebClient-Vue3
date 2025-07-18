import type { Component, ComponentInternalInstance } from 'vue'
import { createVNode, render } from 'vue'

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
  | 'center-center'
  | 'center-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right'

export interface PopupOptions {
  anchor?: AnchorType
  offset?: [number, number]
  content: Component | string
  props?: Record<string, unknown>
}

export interface PopupInstance {
  position: PopupPosition
  options: PopupOptions
  element: HTMLElement
}

export abstract class MapPopup {
  instance: PopupInstance

  constructor(position: PopupPosition, options: PopupOptions, parentComponentInstance: ComponentInternalInstance) {
    const { element } = this.createPopup(
      options.content,
      {
        ...options.props,
        closePopup: this.closePopup.bind(this)
      },
      parentComponentInstance
    )

    this.instance = {
      position,
      options,
      element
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
      render(null, this.instance.element)

      // 移除DOM元素
      this.instance.element.remove()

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
  private createPopup(content, props, parentComponentInstance) {
    let component = content

    if (typeof content === 'string' && parentComponentInstance.appContext.components[content]) {
      component = parentComponentInstance.appContext.components[content]
    }

    const vnode = createVNode(component, props)

    vnode.appContext = vnode.appContext = {
      ...parentComponentInstance.appContext,
      provides: { ...parentComponentInstance.provides }
    }

    const div = document.createElement('div')

    // 5. 渲染到DOM
    render(vnode, div)

    return {
      element: div
    }
  }

  protected abstract addPopup()
  protected abstract removePopup()
}
