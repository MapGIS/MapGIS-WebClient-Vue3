export const useElement = () => {
  // 时间轴的类名
  const timelineClassName = 'cesium-viewer-timelineContainer'
  // 状态栏的类名
  const statusbarClassName = 'cesium-viewer-statusbar-container'

  function getViewerElement(viewer, className) {
    const { container } = viewer

    return Array.from(container.children).find((element): element is HTMLElement =>
      (element as HTMLElement).classList?.contains(className)
    )
  }

  function getTimelineElement(viewer) {
    return getViewerElement(viewer, timelineClassName)
  }

  function getStatusbarElement(viewer) {
    return getViewerElement(viewer, statusbarClassName)
  }

  return { timelineClassName, statusbarClassName, getViewerElement, getTimelineElement, getStatusbarElement }
}
