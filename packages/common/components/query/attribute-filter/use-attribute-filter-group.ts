import { reactive, toRefs } from 'vue'

export const useAttributeFilterGroup = (props, emit) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the emit' variable starts being actually used in the future, please remove them.
  void emit

  const state = reactive({})

  /**
   * 删除指定索引的表达式
   * @param index 索引
   */
  function handleDeleteExpression(index) {
    props.expression.expressions.splice(index, 1)
  }

  return {
    ...toRefs(state),
    // 下面是计算属性
    // 下面是方法
    handleDeleteExpression
  }
}
