import { computed, onMounted, reactive, toRefs, watch, type SetupContext } from 'vue'
import type { AttributeFilterGroupEmits, AttributeFilterGroupProps, FilterItem } from './types'

export const useAttributeFilterGroup = (
  props: AttributeFilterGroupProps,
  emit: SetupContext<AttributeFilterGroupEmits>['emit']
) => {
  void emit

  const state = reactive({
    // 进行属性过滤的图层属性字段信息
    fieldData: props.fieldData
  })

  // 表达式集合匹配符
  const groupItemOper = computed({
    get: () => props.groupItemOper,
    set: value => emit('update:groupItemOper', value)
  })

  // 表达式集合数据
  const tempFilterItems = computed(() => {
    return props.filterGroup as FilterItem[]
  })

  watch(
    () => props.fieldData,
    () => {
      _init()
    }
  )

  onMounted(() => {
    _init()
  })
  /**
   * 删除过滤条件集合
   */
  function handleFilterGroupRemove() {
    emit('removeGroup')
  }

  /**
   * 添加过滤条件集合
   */
  function handleFilterGroupItemAdd() {
    emit('addGroupItem')
  }

  /**
   * 查询表达式变化事件
   * @param val 表达式变化后的值
   * @param index 表达式下标
   */
  function handleQueryExpressionChange(val, index) {
    const targetFilterItems = tempFilterItems.value[index]
    if (targetFilterItems.condition !== val) {
      targetFilterItems.condition = val
      emit('update:filterGroup')
    }
  }

  /**
   * 查询表达式移除事件
   * @param index 表达式下标
   */
  function handleQueryExpressionRemove(index) {
    emit('removeGroupItem', index)
  }

  /**
   * 初始化表达式字段
   */
  function _init() {
    state.fieldData = props.fieldData
  }

  return {
    ...toRefs(state),
    groupItemOper,
    tempFilterItems,
    handleFilterGroupRemove,
    handleFilterGroupItemAdd,
    handleQueryExpressionChange,
    handleQueryExpressionRemove
  }
}
