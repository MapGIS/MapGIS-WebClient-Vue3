export const useElement = () => {
  // 状态栏的类名
  const statusbarClassName = 'mapboxgl-statusbar-container'

  function getMapboxGLElement(mapboxglMap, className) {
    const container = mapboxglMap.getContainer()

    return Array.from(container.children).find((element): element is HTMLElement =>
      (element as HTMLElement).classList?.contains(className)
    )
  }

  function getStatusbarElement(mapboxglMap) {
    return getMapboxGLElement(mapboxglMap, statusbarClassName)
  }

  function createMapboxGLElement(mapboxglMap, tagName, className, style) {
    const element = document.createElement(tagName)
    element.className = className
    if (style) {
      element.style.cssText = style
    }
    mapboxglMap.getContainer().appendChild(element)
    return element
  }

  function destoryMapboxGLElement(mapboxglMap, className) {
    const container = mapboxglMap.getContainer()
    const element = getMapboxGLElement(mapboxglMap, className)
    if (element) {
      container.removeChild(element)
    }
  }

  return {
    statusbarClassName,
    getMapboxGLElement,
    getStatusbarElement,
    createMapboxGLElement,
    destoryMapboxGLElement
  }
}
