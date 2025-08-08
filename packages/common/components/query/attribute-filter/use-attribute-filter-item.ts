import { computed, onMounted, reactive, toRefs, watch, watchEffect } from 'vue'
import type { SetupContext } from 'vue'
import type { AttributeFilterItemProps, AttributeFilterItemEmits } from './types'

export const useAttributeFilterItem = (
  props: AttributeFilterItemProps,
  emit: SetupContext<AttributeFilterItemEmits>['emit']
) => {
  void emit

  const state = reactive({
    // 表达式列表项
    filterItem: props.filterItem,
    // 进行属性过滤的图层属性字段信息
    fieldData: props.fieldData,
    // 值类型
    valueTypeOptions: [
      { label: '值', value: 'value' },
      { label: '字段', value: 'field' },
      { label: '唯一值', value: 'singleValue' }
    ]
  })

  // 默认操作符
  const defaultOper = { label: '等于', value: '=' }

  // 操作符列表
  const operOptions = computed(() => {
    let result = []
    result.push(defaultOper)
    if (!state.filterItem.firstField) {
      return result
    } else {
      const field = state.fieldData.find(
        item => item.name === state.filterItem.firstField || item.alias === state.filterItem.firstField
      )
      const { type } = field
      switch (type) {
        case 'long':
        case 'double':
        case 'float':
          result = [
            { label: '大于', value: '>' },
            { label: '小于', value: '<' },
            { label: '等于', value: '=' },
            { label: '不等于', value: '!=' },
            { label: '最大为', value: '<=' },
            { label: '最小为', value: '>=' },
            { label: '介于', value: 'between' },
            { label: '不介于', value: 'not' },
            { label: '为空', value: 'undefined' },
            { label: '不为空', value: '!undefined' }
          ]
          break
        case 'string':
          result = [
            { label: '等于', value: '=' },
            { label: '不等于', value: '!=' },
            { label: '开头是', value: 'start' },
            { label: '结尾是', value: 'end' },
            { label: '包含', value: 'include' },
            { label: '不包含', value: 'notInclude' },
            { label: '为空', value: 'undefined' },
            { label: '不为空', value: '!undefined' }
          ]
          break
        default:
          break
      }
      return result
    }
  })

  // 是否不需要输入值
  const notInput = computed(() => {
    return ['undefined', '!undefined'].includes(state.filterItem.operValue)
  })

  // 值是否是介于之间 或者不介于之间
  const betweenInput = computed(() => {
    return ['between', 'not'].includes(state.filterItem.operValue)
  })

  // 是否展示值输入框
  const showValueInput = computed(() => {
    return state.filterItem.valueType === 'value'
  })

  // 是否展示值选择框
  const showValueSelect = computed(() => {
    return ['singleValue', 'field'].includes(state.filterItem.valueType)
  })

  // 第二个选择框的数据源
  const valueSelectData = computed(() => {
    if (state.filterItem.valueType === 'singleValue') {
      return state.fieldData
    } else if (state.filterItem.valueType === 'field') {
      const field = state.fieldData.find(
        item => item.name === state.filterItem.firstField || item.alias === state.filterItem.firstField
      )
      const { type } = field
      if (['long', 'double', 'float'].includes(type)) {
        return state.fieldData.filter(item => {
          return ['long', 'double', 'float'].includes(item.type)
        })
      } else if (type === 'string') {
        return state.fieldData.filter(item => {
          return item.type === 'string'
        })
      }
    }
    return []
  })

  watch(
    () => props.fieldData,
    () => {
      _init()
    }
  )

  watch(
    () => props.filterItem,
    () => {
      _init()
    }
  )

  watchEffect(() => {
    // 根据当前表达式构建SQL语句
    if (!state.filterItem.firstField) {
      emit('change', '')
      return
    }
    const { operValue, secondField, secondFieldBetweent } = state.filterItem
    const field = state.fieldData.find(
      item => item.name === state.filterItem.firstField || item.alias === state.filterItem.firstField
    )
    const { name: firstField, type } = field
    const [start, end] = secondFieldBetweent

    let result
    if (!notInput.value && !betweenInput.value) {
      if (operValue === 'start') {
        // 开头是
        result = `${firstField} like '${secondField}%'`
      } else if (operValue === 'end') {
        // 结尾是
        result = `${firstField} like '%${secondField}'`
      } else if (operValue === 'include') {
        // 包含
        result = `${firstField} like '%${secondField}%'`
      } else if (operValue === 'notInclude') {
        // 不包含
        result = `${firstField} not like '%${secondField}%'`
      } else if (type === 'string' && (operValue === '=' || operValue === '!=')) {
        // string类型的等于、不等于的值需要加单引号
        result = `${firstField} ${operValue} '${secondField}'`
      } else {
        // 大于、小于、等于、不等于、最大为、最小为
        result = `${firstField} ${operValue} ${secondField}`
      }
    }
    if (betweenInput.value) {
      if (operValue === 'between') {
        // 介于
        result = `(${firstField} >= ${start} AND ${firstField} <= ${end})`
      } else if (operValue === 'not') {
        // 不介于
        result = `(${firstField} < ${start} AND ${firstField} > ${end})`
      }
    } else if (notInput.value) {
      if (operValue === 'undefined') {
        // 为空
        result = `(${firstField} is null or trim(${firstField}) == '')`
      } else if (operValue === '!undefined') {
        // 不为空
        result = `(${firstField} is not null and trim(${firstField}) != '')`
      }
    }
    // 将结果传出
    emit('change', result)
  })

  onMounted(() => {
    _init()
  })

  /**
   * 表达式选择框变化事件
   */
  function handleOperChange() {
    state.filterItem.secondField = ''
    state.filterItem.secondFieldBetweent = ['', '']
  }
  /**
   * 表达式移除事件
   */
  function handleFilterItemRemove() {
    emit('remove')
  }

  /**
   * 初始化表达式字段
   */
  function _init() {
    state.fieldData = props.fieldData
    state.filterItem = props.filterItem
  }

  return {
    ...toRefs(state),
    operOptions,
    notInput,
    betweenInput,
    showValueInput,
    showValueSelect,
    valueSelectData,
    handleOperChange,
    handleFilterItemRemove
  }
}
