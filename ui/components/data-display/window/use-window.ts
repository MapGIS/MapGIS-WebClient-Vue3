import { ref, reactive, computed, watch } from 'vue'
import type { SetupContext } from 'vue'
import type { WindowProps, WindowEmits } from './types'

const SPECIAL_CHARS_REGEXP = /([:-_]+(.))/g
const MOZ_HACK_REGEXP = /^moz([A-Z])/

const camelCase = function (name: string) {
  return name
    .replace(SPECIAL_CHARS_REGEXP, function (_: string, _separator: string, letter: string, offset: string) {
      return offset ? letter.toUpperCase() : letter
    })
    .replace(MOZ_HACK_REGEXP, 'Moz$1')
}

const getStyle =
  Number(document.DOCUMENT_NODE) < 9
    ? function (element, styleName) {
        if (!element || !styleName) return null
        styleName = camelCase(styleName)
        if (styleName === 'float') {
          styleName = 'styleFloat'
        }
        try {
          switch (styleName) {
            case 'opacity':
              try {
                return element.filters.item('alpha').opacity / 100
              } catch (e) {
                return 1.0
              }
            default:
              return element.style[styleName] || element.currentStyle ? element.currentStyle[styleName] : null
          }
        } catch (e) {
          return element.style[styleName]
        }
      }
    : function (element, styleName) {
        if (!element || !styleName) return null
        styleName = camelCase(styleName)
        if (styleName === 'float') {
          styleName = 'cssFloat'
        }
        try {
          const computed = document.defaultView.getComputedStyle(element, '')
          return element.style[styleName] || computed ? computed[styleName] : null
        } catch (e) {
          return element.style[styleName]
        }
      }

interface DragState {
  windowWidth?: number
  windowHeight?: number
  contentHeight?: number
  headerHeight?: number
}

export const useWindow = (
  props: WindowProps,
  emit: SetupContext<WindowEmits>['emit'],
  windowContainerRef,
  headerContainerRef,
  contentContainerRef
) => {
  // 是否收缩面板
  const shrink = ref(false)
  // 是否全屏
  const fullScreen = ref(props.isFullScreen)
  // 拖拽之后的位置，默认为初始位置
  const dragHorizontalOffset = ref(props.horizontalOffset)
  const dragVerticalOffset = ref(props.verticalOffset)
  const heightPixel = ref(null)
  // 调整大小后的大小，默认为初始大小
  const resizeWidth = ref(props.width)
  const resizeHeight = ref(props.height)
  const relParentEl = ref(null)
  // 拖拽数据
  const dragState = reactive<DragState>({})

  // 同步属性visible
  const syncedVisible = computed({
    get() {
      return props.visible
    },
    set(value) {
      emit('update:visible', value)
    }
  })

  // 是否是水平布局
  // 上下悬停
  const isHorizontal = computed(() => {
    return ['top-center', 'bottom-center', 'center-center'].includes(props.anchor)
  })

  // 是否是垂直布局
  // 左右悬停
  const isVertical = computed(() => {
    return ['center-left', 'center-right', 'center-center'].includes(props.anchor)
  })

  // 是否允许拖动
  // 全屏以及展开时不允许拖动
  const canDragable = computed(() => {
    return props.dragable && !fullScreen.value && !props.expand
  })

  const canResizable = computed(() => {
    return props.resizable && (props.width || props.height)
  })

  // 当前的水平偏移，主要为了保证全屏的时候在0位置
  const currentHorizontalOffset = computed(() => {
    if (canDragable.value) return dragHorizontalOffset.value

    return 0
  })

  // 当前的垂直偏移，主要为了保证全屏的时候在0位置
  const currentVerticalOffset = computed(() => {
    if (canDragable.value) return dragVerticalOffset.value

    return 0
  })

  // 当前的内容宽度
  // 全屏(fullScreen)|水平展开(expand && isHorizontal)：计算宽度
  // 正常情况：使用传入的宽度
  const currentWidthPixel = computed(() => {
    if (fullScreen.value || (props.expand && isHorizontal)) {
      // 全屏|水平展开：100%
      return '100%'
    }

    if (props.width) {
      return `${resizeWidth.value}px`
    }

    return null
  })

  // 当前的内容高度
  // 全屏(fullScreen)|垂直展开(expand && isVertical)
  // 正常情况：使用传入的高度并加上title的高度
  const currentHeightPixel = computed(() => {
    if (shrink.value) {
      return '36px'
    }

    if (fullScreen.value || (props.expand && isVertical)) {
      // 全屏|垂直展开：高度100%
      return '100%'
    }

    // 布局高度加上title高度
    if (heightPixel.value) {
      return `calc(${heightPixel.value} + 36px)`
    }

    return null
  })

  // 最小宽度和最大宽度
  const minWidthPixel = computed(() => {
    return props.minWidth ? `${props.minWidth}px` : '240px'
  })

  const maxWidthPixel = computed(() => {
    return props.maxWidth ? `${props.maxWidth}px` : `calc(100% - ${currentHorizontalOffset.value}px)`
  })

  // 最小高度和最大高度
  const minHeightPixel = computed(() => {
    return props.minHeight ? `${props.minHeight}px` : '48px'
  })

  const maxHeightPixel = computed(() => {
    return props.maxHeight ? `${props.maxHeight}px` : `calc(100% - ${currentVerticalOffset.value}px)`
  })

  const maxHeightPixelContent = computed(() => {
    return props.maxHeight ? `${props.maxHeight - 36}px` : `calc(100% - ${currentVerticalOffset.value + 36}px)`
  })

  const style = computed(() => {
    const styleObj: {
      width?: string
      height?: string
      minWidth?: string
      minHeight?: string
      maxWidth?: string
      maxHeight?: string
    } = {}

    if (currentWidthPixel.value) {
      styleObj.width = currentWidthPixel.value
    } else {
      styleObj.minWidth = minWidthPixel.value
      styleObj.maxWidth = maxWidthPixel.value
    }

    if (currentHeightPixel.value) {
      styleObj.height = currentHeightPixel.value
    } else {
      styleObj.minHeight = minHeightPixel.value
      styleObj.maxHeight = maxHeightPixel.value
    }

    return styleObj
  })

  const toolbarClass = computed(() => {
    return {
      actions: true
    }
  })

  watch(
    () => props.horizontalOffset,
    newVal => {
      dragHorizontalOffset.value = newVal
    }
  )

  watch(
    () => props.verticalOffset,
    newVal => {
      dragVerticalOffset.value = newVal
    }
  )

  watch(
    () => props.isFullScreen,
    newVal => {
      fullScreen.value = newVal
    }
  )

  watch(resizeHeight, () => {
    if (resizeHeight.value) {
      heightPixel.value = `${resizeHeight.value}px`
    }
  })

  /**
   *  获取拖拽元素相对位置参考元素
   */
  function getRelativeEl(el) {
    let parent = el.parentNode
    while (parent !== document.documentElement && getStyle(parent, 'position') === 'static') {
      parent = parent.parentNode
    }
    return parent
  }

  function onBeforeDrag() {
    dragState.windowWidth = windowContainerRef.value.$el.clientWidth
    dragState.windowHeight = windowContainerRef.value.$el.clientHeight
    dragState.contentHeight = contentContainerRef.value.clientHeight
    dragState.headerHeight = headerContainerRef.value.clientHeight
  }

  // 拖拽事件
  // 只有在允许拖拽的时候生效
  // 通过此次拖拽的相对位置以及上次的位置计算新的位置
  // 注意xy的加减问题
  function onDrag({ delta: { x, y } }) {
    if (canDragable.value) {
      // 基于左右计算x轴偏移量
      let offsetX
      let minOffsetX
      let maxOffsetX

      if (props.anchor.includes('left')) {
        offsetX = dragHorizontalOffset.value + x

        if (props.dragRange) {
          minOffsetX = 0
          maxOffsetX = relParentEl.value.clientWidth - dragState.windowWidth
        } else {
          minOffsetX = -dragState.windowWidth
          maxOffsetX = relParentEl.value.clientWidth
        }
      } else if (props.anchor.includes('right')) {
        offsetX = dragHorizontalOffset.value - x

        if (props.dragRange) {
          minOffsetX = 0
          maxOffsetX = relParentEl.value.clientWidth - dragState.windowWidth
        } else {
          minOffsetX = -dragState.windowWidth
          maxOffsetX = relParentEl.value.clientWidth
        }
      } else if (props.anchor.includes('-center')) {
        offsetX = dragHorizontalOffset.value + x

        if (props.dragRange) {
          minOffsetX = -(relParentEl.value.clientWidth - dragState.windowWidth) / 2
          maxOffsetX =
            relParentEl.value.clientWidth -
            dragState.windowWidth -
            (relParentEl.value.clientWidth - dragState.windowWidth) / 2
        } else {
          minOffsetX = -dragState.windowWidth - (relParentEl.value.clientWidth - dragState.windowWidth) / 2
          maxOffsetX = relParentEl.value.clientWidth - (relParentEl.value.clientWidth - dragState.windowWidth) / 2
        }
      }

      // 保证在可视范围内
      if (offsetX > maxOffsetX) offsetX = maxOffsetX
      if (offsetX < minOffsetX) offsetX = minOffsetX

      // 基于上下计算y轴偏移量
      let offsetY
      let minOffsetY
      let maxOffsetY
      if (props.anchor.includes('top')) {
        offsetY = dragVerticalOffset.value + y
        if (props.dragRange) {
          minOffsetY = 0
          maxOffsetY = relParentEl.value.clientHeight - dragState.windowHeight
        } else {
          minOffsetY = 0
          maxOffsetY = relParentEl.value.clientHeight - dragState.headerHeight
        }
      } else if (props.anchor.includes('bottom')) {
        offsetY = dragVerticalOffset.value - y
        if (props.dragRange) {
          minOffsetY = 0
          maxOffsetY = relParentEl.value.clientHeight - dragState.windowHeight
        } else {
          minOffsetY = -dragState.contentHeight
          maxOffsetY = relParentEl.value.clientHeight - dragState.windowHeight
        }
      } else if (props.anchor.includes('center-')) {
        offsetY = dragVerticalOffset.value + y
        if (props.dragRange) {
          minOffsetY = -(relParentEl.value.clientHeight - dragState.windowHeight) / 2
          maxOffsetY =
            relParentEl.value.clientHeight -
            dragState.windowHeight -
            (relParentEl.value.clientHeight - dragState.windowHeight) / 2
        } else {
          minOffsetY = -(relParentEl.value.clientHeight - dragState.windowHeight) / 2
          maxOffsetY =
            relParentEl.value.clientHeight -
            dragState.headerHeight -
            (relParentEl.value.clientHeight - dragState.windowHeight) / 2
        }
      }

      // 保证在可视范围内
      if (offsetY > maxOffsetY) offsetY = maxOffsetY
      if (offsetY < minOffsetY) offsetY = minOffsetY
      dragHorizontalOffset.value = offsetX
      dragVerticalOffset.value = offsetY
    }
  }

  function onMousedown(func, beforeFunc, e) {
    // 从DOM树向上查找定位元素，如无，就取documentElement
    relParentEl.value = getRelativeEl(windowContainerRef.value.$el)

    beforeFunc()

    let startX = e.clientX
    let startY = e.clientY

    const move = moveEvent => {
      moveEvent.preventDefault()
      moveEvent.stopPropagation()

      let offsetX = 0
      let offsetY = 0

      offsetX = moveEvent.clientX - startX
      startX += offsetX
      offsetY = moveEvent.clientY - startY
      startY += offsetY

      func({ delta: { x: offsetX, y: offsetY } })
    }

    const up = moveEvent => {
      document.removeEventListener('mousemove', move, true)
      document.removeEventListener('mouseup', up, true)
    }
    document.addEventListener('mousemove', move, true)
    document.addEventListener('mouseup', up, true)
  }

  function onBeforeResizeWindow() {}

  // 调整大小（暂时没有考虑dragRange）
  function onResizeWindow({ delta: { x, y } }) {
    if (!props.resizable) return

    // 只处理宽度有值的面板
    if (!props.width) return

    let rx = x
    const maxWidth = relParentEl.value.clientWidth

    if (resizeWidth.value + x <= props.width) {
      rx = props.width - resizeWidth.value
      resizeWidth.value = props.width
    } else if (resizeWidth.value + x >= maxWidth) {
      // 不能将窗口调整到主视图外面去，否则将调不回来
      rx = maxWidth - resizeWidth.value
      resizeWidth.value = maxWidth
    } else {
      resizeWidth.value += x
    }

    if (props.anchor.includes('right')) {
      dragHorizontalOffset.value -= rx
    }

    // 只处理高度有值的面板
    if (!props.height) {
      emit('resize', { width: resizeWidth.value })
      return
    }

    let ry = y
    const maxHeight = relParentEl.value.clientHeight - headerContainerRef.value.clientHeight

    if (resizeHeight.value + y <= props.height) {
      ry = props.height - resizeHeight.value
      resizeHeight.value = props.height
    } else if (resizeHeight.value + y >= maxHeight) {
      // 不能将窗口调整到主视图下面去，否则将调不回来
      ry = maxHeight - resizeHeight.value
      resizeHeight.value = maxHeight
    } else {
      resizeHeight.value += ry
    }

    if (props.anchor.includes('bottom')) {
      dragVerticalOffset.value -= ry
    }

    emit('resize', {
      width: resizeWidth.value,
      height: resizeHeight.value
    })
  }
  function onFullScreen() {
    fullScreen.value = !fullScreen.value
    emit('window-size', fullScreen.value ? 'max' : 'normal')
  }
  // 关闭事件
  function onClose() {
    syncedVisible.value = false
  }

  if (props.height) {
    heightPixel.value = `${props.height}px`
  } else {
    // 如果height为undefined
    if (['top-left', 'top-right', 'top-center'].includes(props.anchor) && typeof props.bottom !== 'undefined') {
      heightPixel.value = `calc(100% - 36px - ${props.verticalOffset}px - ${props.bottom}px)`
    } else if (
      ['bottom-left', 'bottom-right', 'bottom-center'].includes(props.anchor) &&
      typeof props.top !== 'undefined'
    ) {
      heightPixel.value = `calc(100% - 36px - ${props.verticalOffset}px - ${props.top}px)`
    }
  }

  return {
    style,
    toolbarClass,
    shrink,
    fullScreen,
    canDragable,
    canResizable,
    syncedVisible,
    currentHorizontalOffset,
    currentVerticalOffset,
    currentHeightPixel,
    maxHeightPixelContent,
    onClose,
    onMousedown,
    onDrag,
    onBeforeDrag,
    onResizeWindow,
    onBeforeResizeWindow,
    onFullScreen
  }
}
