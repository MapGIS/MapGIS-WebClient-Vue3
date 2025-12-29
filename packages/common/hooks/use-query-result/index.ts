import { toRefs, reactive, onUnmounted, onMounted, computed, nextTick } from 'vue'
import { useView, useElement } from '@mapgis/webclient-vue3-common-hooks'
import { uuid } from '@mapgis/webclient-vue3-ui-utils'

// 属性表容器元素映射表，以viewId为key，其值是属性表容器元素列表，类似{id1: [e1, e2, e3, ...], id2: [e1, e2, e3, ...], ...}
// 由于每次打开属性表会销毁之前的，所以实际每个viewId对应的元素列表中只有1个元素
const attributeTableContainerElementMap = reactive({})

export const useQueryResult = props => {
  const { getViewContainer } = useView()
  const { getMapElement, createAttributeTableElement, getAttributeTableElement, destroyAttributeTableElement } =
    useElement()

  const state = reactive({
    // 查询结果参数
    queryResult: props.queryResult,
    // 视图ID
    viewId: '',
    // 元素ID
    elementId: ''
  })

  /**
   * 属性表元素
   */
  const attributeTableContainerElement = computed(() => {
    if (attributeTableContainerElementMap[state.viewId]) {
      return attributeTableContainerElementMap[state.viewId].find(element => element.id === state.elementId)
    }

    return null
  })

  /**
   * 组件挂载后
   */
  onMounted(() => {
    state.viewId = getViewContainer().id
    state.elementId = uuid()
  })

  /**
   * 组件卸载前
   */
  onUnmounted(() => {
    destroyAttributeTable()
  })

  async function tryOpenAttributeTable() {
    if (!state.queryResult.inAttributeTable) {
      return
    }

    destroyAttributeTable()

    await nextTick()

    createAttributeTableElement(state.queryResult.style, `mapgis-ui-placement--${state.queryResult.position}`)
    const containerElement = getAttributeTableElement()

    if (!containerElement) {
      return
    }

    if (!attributeTableContainerElementMap[state.viewId]) {
      attributeTableContainerElementMap[state.viewId] = []
    }

    containerElement.id = state.elementId
    attributeTableContainerElementMap[state.viewId].push(containerElement)
  }

  function getAttributeTableMaxHeight(tableElement) {
    const viewContainerElement = getViewContainer()
    const tableContainerElement = getAttributeTableElement()
    // 获取状态栏元素，cesium引擎、mapboxgl引擎、leaflet引擎，请确保classname与场景视图和地图视图组件中的元素一致
    const statusbarContainerElement =
      getMapElement('cesium-viewer-statusbar-container') ||
      getMapElement('mapboxgl-statusbar-container') ||
      getMapElement('leaflet-statusbar-container')

    if (state.queryResult.customAttributeTableMaxHeight) {
      return state.queryResult.customAttributeTableMaxHeight({
        viewContainerElement,
        tableContainerElement,
        tableElement
      })
    }

    switch (state.queryResult.position) {
      case 'top-center':
      case 'top-right':
      case 'top-left':
        return (
          tableContainerElement.clientHeight -
          (tableElement.getBoundingClientRect().top - viewContainerElement.getBoundingClientRect().top)
        )
      case 'center-center':
        return (
          viewContainerElement.clientHeight -
          (tableElement.getBoundingClientRect().top - viewContainerElement.getBoundingClientRect().top) -
          (viewContainerElement.getBoundingClientRect().bottom - tableContainerElement.getBoundingClientRect().bottom)
        )
      default:
        return (
          viewContainerElement.clientHeight -
          (tableElement.getBoundingClientRect().top - viewContainerElement.getBoundingClientRect().top) -
          (statusbarContainerElement ? statusbarContainerElement.offsetHeight : 0)
        )
    }
  }

  function destroyAttributeTable() {
    const containerElement = getAttributeTableElement()

    if (containerElement) {
      destroyAttributeTableElement()

      // 需要清除所有元素
      if (attributeTableContainerElementMap[state.viewId]) {
        return attributeTableContainerElementMap[state.viewId].splice(0)
      }
    }
  }

  function updateAttributeTableStyle(style) {
    const containerElement = getAttributeTableElement()

    if (containerElement) {
      // 更新样式
      containerElement.setAttribute('style', style)
    }
  }

  return {
    ...toRefs(state),
    attributeTableContainerElement,
    tryOpenAttributeTable,
    getAttributeTableMaxHeight,
    destroyAttributeTable,
    updateAttributeTableStyle
  }
}
