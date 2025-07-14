import { useView } from '../use-view'

export const useElement = () => {
  const { getViewContainer } = useView()

  // 属性表的类名
  const attributeTableClassName = 'map-attribute-table-container'

  function getMapElement(className) {
    return Array.from(getViewContainer().children).find((element): element is HTMLElement =>
      (element as HTMLElement).classList?.contains(className)
    )
  }

  function createMapElement(tagName, className, style) {
    const element = document.createElement(tagName)
    element.className = className
    if (style) {
      element.style.cssText = style
    }
    getViewContainer().appendChild(element)
    return element
  }

  function destroyMapElement(className) {
    const element = getMapElement(className)
    if (element) {
      getViewContainer().removeChild(element)
    }
  }

  function getAttributeTableElement() {
    return getMapElement(attributeTableClassName)
  }

  function createAttributeTableElement(style, extraClassName?: string) {
    createMapElement(
      'div',
      extraClassName ? `${attributeTableClassName} ${extraClassName}` : attributeTableClassName,
      style
    )
  }

  function destroyAttributeTableElement() {
    destroyMapElement(attributeTableClassName)
  }

  return {
    attributeTableClassName,
    createAttributeTableElement,
    getAttributeTableElement,
    destroyAttributeTableElement,
    getMapElement,
    createMapElement,
    destroyMapElement
  }
}
