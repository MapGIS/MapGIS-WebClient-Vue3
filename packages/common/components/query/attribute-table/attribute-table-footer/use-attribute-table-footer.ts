import { reactive, toRefs } from 'vue'
import type { SetupContext } from 'vue'
import type { AttributeTableFooterProps, AttributeTableFooterEmits } from '../types'

export const useAttributeTableFooter = (
  props: AttributeTableFooterProps,
  emit: SetupContext<AttributeTableFooterEmits>['emit']
) => {
  void props
  void emit

  const state = reactive({
    // 属性表分页参数
    pagination: props.pagination
  })

  /**
   * 分页信息
   * @param total
   * @param range
   * @returns
   */
  function showPaginationTotal(total, range) {
    return `显示${range[0]}-${range[1]}条，共有 ${total}条`
  }

  /**
   * pageSize变化事件
   * @param current 当前页
   * @param size 当前页pageSize数量
   */
  function handleOnPaginationShowSizeChange(current, size) {
    state.pagination.curren = current
    state.pagination.pageSize = size
    emit('page-change')
  }

  /**
   * 分页数变化事件
   * @param page 变化后的页数
   */
  function handleOnPaginationChange(page) {
    state.pagination.current = page
    emit('page-change')
  }

  return { ...toRefs(state), showPaginationTotal, handleOnPaginationShowSizeChange, handleOnPaginationChange }
}
