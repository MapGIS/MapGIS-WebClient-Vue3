import { toRefs, reactive, onUnmounted } from 'vue'
import { useView, useElement } from '@mapgis/webclient-vue3-common-hooks'

export const useQueryResult = props => {
  const { getViewContainer } = useView()
  const { createAttributeTableElement, getAttributeTableElement, destoryAttributeTableElement } = useElement()

  const state = reactive({
    // 查询结果参数
    queryResult: props.queryResult,
    // 属性表的容器元素
    attributeTableContainerElement: null
  })

  function tryOpenAttributeTable() {
    if (!state.queryResult.inAttributeTable) {
      return
    }

    let containerElement = getAttributeTableElement()
    if (!containerElement) {
      createAttributeTableElement(state.queryResult.style, `mapgis-ui-placement--${state.queryResult.position}`)
      containerElement = getAttributeTableElement()
    }

    if (!containerElement) {
      return
    }

    state.attributeTableContainerElement = containerElement
  }

  function getAttributeTableMaxHeight(tableElement) {
    const viewContainerElement = getViewContainer()
    const tableContainerElement = getAttributeTableElement()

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
          (tableElement.getBoundingClientRect().top - viewContainerElement.getBoundingClientRect().top)
        )
    }
  }

  onUnmounted(() => {
    destoryAttributeTable()
  })

  function destoryAttributeTable() {
    const containerElement = getAttributeTableElement()

    if (containerElement) {
      destoryAttributeTableElement()
    }
  }

  return { ...toRefs(state), tryOpenAttributeTable, getAttributeTableMaxHeight, destoryAttributeTable }
}
