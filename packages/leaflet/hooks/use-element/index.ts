export const useElement = () => {
  // 状态栏的类名
  const statusbarClassName = 'leaflet-statusbar-container'

  function getLeafletElement(leafletMap, className) {
    const container = leafletMap.getContainer().parentElement

    return Array.from(container.children).find((element): element is HTMLElement =>
      (element as HTMLElement).classList?.contains(className)
    )
  }

  function getStatusbarElement(leafletMap) {
    return getLeafletElement(leafletMap, statusbarClassName)
  }

  function createLeafletElement(leafletMap, tagName, className, style) {
    const element = document.createElement(tagName)
    element.className = className
    if (style) {
      element.style.cssText = style
    }
    leafletMap.getContainer().parentElement.appendChild(element)
    return element
  }

  function destroyLeafletElement(leafletMap, className) {
    const container = leafletMap.getContainer().parentElement
    const element = getLeafletElement(leafletMap, className)
    if (element) {
      container.removeChild(element)
    }
  }

  return {
    statusbarClassName,
    getLeafletElement,
    getStatusbarElement,
    createLeafletElement,
    destroyLeafletElement
  }
}
