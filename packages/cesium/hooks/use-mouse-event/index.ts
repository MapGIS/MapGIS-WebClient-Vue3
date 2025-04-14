import { onUnmounted, reactive } from 'vue'
import { throttle } from 'lodash-es'
import { useScene } from '../use-scene'

type EventCallback = (movement) => void
type EventRecord = {
  type
  modifier?
  callback: EventCallback
  throttled?: boolean
}

interface RegisterOptions {
  modifier?
  throttle?: number
}

export function useMouseEvent(element?: HTMLElement) {
  const { Cesium, viewer } = useScene()

  const state = reactive({
    handler: null,
    events: new Map<string, EventRecord>()
  })

  // 初始化事件处理器
  const initHandler = () => {
    if (!state.handler) {
      state.handler = new Cesium.ScreenSpaceEventHandler(element || viewer.scene.canvas)
    }
    return state.handler
  }

  // 注册事件（带节流支持）
  const registerEvent = (type, callback: EventCallback, options?: RegisterOptions) => {
    const handler = initHandler()
    const key = `${type}_${options?.modifier || 'default'}`

    // 节流处理（默认100ms）
    let finalCallback = callback
    const throttleTime = options?.throttle ?? (type === Cesium.ScreenSpaceEventType.MOUSE_MOVE ? 100 : undefined)

    if (throttleTime && throttleTime > 0) {
      finalCallback = throttle(callback, throttleTime)
    }

    handler.setInputAction(finalCallback, type, options?.modifier)
    state.events.set(key, {
      type,
      modifier: options?.modifier,
      callback: finalCallback,
      throttled: !!throttleTime
    })

    return { unregisterEvent: () => unregisterEvent(type, options?.modifier) }
  }

  // 移除单个事件（包含节流处理）
  const unregisterEvent = (type, modifier) => {
    const key = `${type}_${modifier || 'default'}`
    const record = state.events.get(key)

    if (record) {
      // 取消节流函数的待执行操作
      if (record.throttled) {
        ;(record.callback as any).cancel?.()
      }
      state.handler?.removeInputAction(record.type, record.modifier)
      state.events.delete(key)
    }
  }

  // 清空所有事件并销毁handler
  const clearAllEvents = () => {
    // 清理所有节流回调
    state.events.forEach(record => {
      if (record.throttled) {
        ;(record.callback as any).cancel?.()
      }
    })

    // 移除所有事件监听
    state.events.forEach(({ type, modifier }) => {
      state.handler?.removeInputAction(type, modifier)
    })
    state.events.clear()

    // 销毁handler实例
    if (state.handler) {
      state.handler.destroy()
      state.handler = null
    }
  }

  // 自动销毁逻辑
  onUnmounted(() => {
    clearAllEvents() // 直接复用clear方法
  })

  return {
    /**
     * 基础方法
     */
    registerEvent,
    unregisterEvent,
    clearAllEvents,

    /**
     * 快捷方法
     */
    // 左键系列
    onClick: (callback: EventCallback) => registerEvent(Cesium.ScreenSpaceEventType.LEFT_CLICK, callback),
    onDoubleClick: (callback: EventCallback) => registerEvent(Cesium.ScreenSpaceEventType.LEFT_DOUBLE_CLICK, callback),
    onMouseDown: (callback: EventCallback) => registerEvent(Cesium.ScreenSpaceEventType.LEFT_DOWN, callback),
    onMouseUp: (callback: EventCallback) => registerEvent(Cesium.ScreenSpaceEventType.LEFT_UP, callback),

    // 右键系列
    onRightClick: (callback: EventCallback, modifier?) =>
      registerEvent(Cesium.ScreenSpaceEventType.RIGHT_CLICK, callback, { modifier }),
    onRightDown: (callback: EventCallback) => registerEvent(Cesium.ScreenSpaceEventType.RIGHT_DOWN, callback),
    onRightUp: (callback: EventCallback) => registerEvent(Cesium.ScreenSpaceEventType.RIGHT_UP, callback),

    // 鼠标移动（默认100ms节流）
    onMouseMove: (callback: EventCallback, throttleMs = 100) =>
      registerEvent(Cesium.ScreenSpaceEventType.MOUSE_MOVE, callback, { throttle: throttleMs }),

    // 滚轮事件
    onWheel: (callback: EventCallback) => registerEvent(Cesium.ScreenSpaceEventType.WHEEL, callback),

    // 中键系列
    onMiddleClick: (callback: EventCallback) => registerEvent(Cesium.ScreenSpaceEventType.MIDDLE_CLICK, callback),
    onMiddleDown: (callback: EventCallback) => registerEvent(Cesium.ScreenSpaceEventType.MIDDLE_DOWN, callback),
    onMiddleUp: (callback: EventCallback) => registerEvent(Cesium.ScreenSpaceEventType.MIDDLE_UP, callback)
  }
}
