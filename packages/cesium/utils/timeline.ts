import { useScene } from './scene'
import { useElement } from './element'

export const useTimeline = () => {
  // 获取场景相关信息
  const { Cesium, viewer } = useScene()
  // 获取场景视图元素相关信息
  const { timelineClassName, getStatusbarElement, getTimelineElement } = useElement()

  function createTimeline() {
    // 创建自定义时间轴容器
    const timelineContainer = document.createElement('div')
    timelineContainer.className = timelineClassName
    timelineContainer.style.cssText = 'left:0px;right:0px'
    viewer.container.appendChild(timelineContainer)

    // 创建新时间轴
    const timeline = new Cesium.Timeline(timelineContainer, viewer.clock)

    // 监听时间轴事件
    timeline.addEventListener(
      'settime',
      e => {
        viewer.clock.currentTime = e.timeJulian
        viewer.clock.shouldAnimate = false
      },
      false
    )

    // 初始化时间轴范围
    timeline.zoomTo(viewer.clock.startTime, viewer.clock.stopTime)

    // 在创建后更新时间轴的样式
    _updateTimelineStyleOnCreated(viewer)
  }

  function destoryTimeline() {
    const { container } = viewer
    const timelineElement = getTimelineElement(viewer)
    if (timelineElement) {
      // 移除元素
      container.removeChild(timelineElement)
    }

    // 在销毁后更新状态栏的样式
    _updateStatusbarStyleOnDestoryed(viewer)
  }

  function isTimelineVisible() {
    return getTimelineElement(viewer) != null
  }

  function _updateTimelineStyleOnCreated(viewer) {
    const statusbarElement = getStatusbarElement(viewer)
    const timelineElement = getTimelineElement(viewer)

    // 判断状态栏是否存在，如果存在则需要调整时间轴的位置
    if (statusbarElement) {
      timelineElement.style.bottom = '30px'
    }
  }

  // 在销毁后更新状态栏的样式
  function _updateStatusbarStyleOnDestoryed(viewer) {
    const statusbarElement = getStatusbarElement(viewer)

    // 判断状态栏是否存在，如果存在则需要调整状态栏的位置
    if (statusbarElement) {
      statusbarElement.style.bottom = '0px'
    }
  }

  return { createTimeline, destoryTimeline, isTimelineVisible }
}
