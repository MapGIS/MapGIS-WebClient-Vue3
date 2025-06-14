import { computed, reactive, toRefs, watch } from 'vue'
import type { SetupContext } from 'vue'
import type { AttributeTableColumnSettingProps, AttributeTableColumnSettingEmits } from '../types'

export const useAttributeTableColumnSetting = (
  props: AttributeTableColumnSettingProps,
  emit: SetupContext<AttributeTableColumnSettingEmits>['emit']
) => {
  void props
  void emit

  const state = reactive({
    // 属性表展示列
    columns: props.columns as any
  })

  watch(
    () => props.columns,
    columns => {
      state.columns = columns
    }
  )

  // 列展示是否半选
  const indeterminate = computed(() => {
    return !isColumnAllSelected.value && state.columns.some(column => column.visible)
  })

  // 列展示是否全部选中
  const isColumnAllSelected = computed(() => {
    return state.columns.every(column => column.visible)
  })

  /**
   * 列展示全选/取消全选事件
   */
  function handleColumnAllSelectChange() {
    // 全部选中则取消选中
    if (isColumnAllSelected.value) {
      state.columns.forEach(column => (column.visible = false))
    } else if (indeterminate.value) {
      // 半选状态则全部选中
      state.columns.forEach(column => (column.visible = true))
    } else {
      state.columns.forEach(column => (column.visible = true))
    }
  }

  function handleResetColumns() {
    emit('reset-columns')
  }

  /**
   * 展示列拖动开始事件
   * @param e event事件
   */
  function handleColumnDragStart(e) {
    console.log(e)
  }

  /**
   * 展示列拖动结束事件
   * @param e event事件
   */
  function handleColumnDragStartEnd(e) {
    console.log(e)
  }

  /**
   * 展示列显示/隐藏事件
   * @param column 显示/隐藏的展示列
   */
  function handleColumnShowChange(column) {
    // 移除展示列的fixed、fixedIndex属性
    column.fixed && delete column.fixed
    column.fixedIndex && delete column.fixedIndex
  }

  /**
   * 展示列位置变化事件
   * @param column 当前操作的列
   * @param position 当前列固定的位置 左/右
   */
  function handleColumnOrderChange(column, position) {
    // 查找最大的固定位置下标，只增加，取消固定的列移除排序，展示列不重新排序
    const maxFixedIndex = state.columns.filter(column => column.fixed === position).length
    if (position === 'left') {
      if (!column.fixed || column.fixed === 'right') {
        column.fixed = 'left'
        column.fixedIndex = maxFixedIndex + 1
      } else {
        column.fixed = undefined
        column.fixedIndex = undefined
      }
    } else if (position === 'right') {
      if (!column.fixed || column.fixed === 'left') {
        column.fixed = 'right'
        column.fixedIndex = maxFixedIndex + 1
      } else {
        column.fixed = undefined
        column.fixedIndex = undefined
      }
    }
  }

  return {
    ...toRefs(state),
    indeterminate,
    isColumnAllSelected,
    handleColumnAllSelectChange,
    handleResetColumns,
    handleColumnDragStart,
    handleColumnDragStartEnd,
    handleColumnShowChange,
    handleColumnOrderChange
  }
}
