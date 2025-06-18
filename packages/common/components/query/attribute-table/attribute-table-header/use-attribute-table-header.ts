import { reactive, toRefs, watch } from 'vue'
import type { SetupContext } from 'vue'
import type { AttributeTableHeaderProps, AttributeTableHeaderEmits } from '../types'

export const useAttributeTableHeader = (
  props: AttributeTableHeaderProps,
  emit: SetupContext<AttributeTableHeaderEmits>['emit']
) => {
  void props
  void emit

  const state = reactive({
    // 是否进行范围过滤
    filterWithMap: false,
    // 是否高亮已选择
    hightlightSelection: false,
    // 属性表展示列
    columns: props.columns,
    // 属性表是否全屏显示
    isFullscreen: props.isFullscreen
  })

  watch(
    () => props.columns,
    columns => {
      state.columns = columns
    }
  )

  watch(
    () => props.isFullscreen,
    isFullscreen => {
      state.isFullscreen = isFullscreen
    }
  )

  /**
   * 清除勾选
   */
  function handleClearSelectClick() {
    emit('clear-select')
  }

  /**
   * 刷新事件
   */
  function handleRefreshClick() {
    emit('refresh')
  }

  /**
   * 展示列重置事件
   */
  function handleResetColumns() {
    emit('reset-columns')
  }

  /**
   * 属性表是否全屏状态变化事件
   */
  function handleFullscreenChange() {
    state.isFullscreen = !state.isFullscreen
    emit('fullscreen-change')
  }

  return { ...toRefs(state), handleClearSelectClick, handleRefreshClick, handleResetColumns, handleFullscreenChange }
}
