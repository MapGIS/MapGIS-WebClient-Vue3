import { useScene } from '../use-scene'
import { useElement } from '../use-element'
import { sprintf } from 'sprintf-js'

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

    // 格式化时间轴上的时间标签
    timeline.makeLabel = _dateTimeFormatter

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

  function destroyTimeline() {
    const { container } = viewer
    const timelineElement = getTimelineElement(viewer)
    if (timelineElement) {
      // 移除元素
      container.removeChild(timelineElement)
    }

    // 在销毁后更新状态栏的样式
    _updateStatusbarStyleOndestroyed(viewer)
  }

  function isTimelineVisible() {
    return getTimelineElement(viewer) != null
  }

  // 自定义日期和时间格式化函数
  function _dateTimeFormatter(datetime, _viewModel, ignoredate) {
    const adjustedTime = Cesium.JulianDate.addHours(datetime, 8, new Cesium.JulianDate())
    const gregorian = Cesium.JulianDate.toGregorianDate(adjustedTime)

    // 格式化日期部分（例如：2025年3月26日）
    const datePart = `${gregorian.year}年${gregorian.month}月${gregorian.day}日`

    // 格式化时间部分（例如：14:30:45）
    const timePart = sprintf('%02d:%02d:%02d', gregorian.hour, gregorian.minute, gregorian.second)

    return ignoredate ? timePart : `${datePart} ${timePart}`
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
  function _updateStatusbarStyleOndestroyed(viewer) {
    const statusbarElement = getStatusbarElement(viewer)

    // 判断状态栏是否存在，如果存在则需要调整状态栏的位置
    if (statusbarElement) {
      statusbarElement.style.bottom = '0px'
    }
  }

  return { createTimeline, destroyTimeline, isTimelineVisible }
}
