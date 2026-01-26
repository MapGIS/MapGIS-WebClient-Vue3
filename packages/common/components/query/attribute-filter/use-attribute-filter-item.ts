import { reactive, toRefs, computed, watch } from 'vue'

export const useAttributeFilterItem = (props, emit) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the emit' variable starts being actually used in the future, please remove them.
  void emit

  const state = reactive({
    valueOptions: [],
    isNumberValue: false,
    isUniqueField: false,
    numberOperators: [
      { label: '等于', value: '=' },
      { label: '不等于', value: '!=' },
      { label: '大于', value: '>' },
      { label: '小于', value: '<' },
      { label: '最大为', value: '<=' },
      { label: '最小为', value: '>=' },
      { label: '介于', value: 'BETWEEN AND' },
      { label: '不介于', value: 'NOT BETWEEN AND' },
      { label: '为空', value: 'IS NULL' },
      { label: '不为空', value: 'IS NOT NULL' }
    ],
    stringOperators: [
      { label: '等于', value: '=' },
      { label: '不等于', value: '!=' },
      { label: '为空', value: 'IS NULL' },
      { label: '不为空', value: 'IS NOT NULL' },
      { label: '开头是', value: "LIKE 'x%'" },
      { label: '结尾是', value: "LIKE '%x'" },
      { label: '包含', value: "LIKE '%x%'" },
      { label: '不包含', value: "NOT LIKE '%x%'" }
    ],
    supportedNumberFieldTypes: ['long', 'short', 'int', 'float', 'double'],
    supportedStringFieldTypes: ['string'],
    supportedUniqueFieldTypes: ['long', 'short', 'int', 'string']
  })

  const validFields = computed(() => {
    return props.fields.filter(field => {
      return state.supportedNumberFieldTypes.concat(state.supportedStringFieldTypes).includes(field.type)
    })
  })

  const validOperators = computed(() => {
    const fieldItem = validFields.value.find(field => field.name === props.expression.field)

    if (fieldItem) {
      if (state.supportedNumberFieldTypes.includes(fieldItem.type)) {
        return state.numberOperators
      }

      if (state.supportedStringFieldTypes.includes(fieldItem.type)) {
        return state.stringOperators
      }
    }

    return []
  })

  const isBetweenOperator = computed(() => {
    return props.expression.operator === 'BETWEEN AND' || props.expression.operator === 'NOT BETWEEN AND'
  })

  const isNullOperator = computed(() => {
    return props.expression.operator === 'IS NULL' || props.expression.operator === 'IS NOT NULL'
  })

  watch(
    () => props.expression.field,
    () => {
      const fieldItem = validFields.value.find(field => field.name === props.expression.field)

      if (fieldItem) {
        state.isNumberValue = state.supportedNumberFieldTypes.includes(fieldItem.type)
        state.isUniqueField = state.supportedUniqueFieldTypes.includes(fieldItem.type)
      } else {
        state.isNumberValue = false
        state.isUniqueField = false
      }

      _getValueOptions()
    },
    { immediate: true }
  )

  watch(
    () => props.layerService,
    () => {
      _getValueOptions()
    }
  )

  function handleExpressionChange() {
    _resetValue()
  }

  /**
   * 初始化字段唯一值列表
   */
  async function _getValueOptions() {
    state.valueOptions = []

    if (props.layerService && props.expression.field) {
      let result = await props.layerService.getUniqueValues(props.expression.field, props.layerQueryOptions)
      // getUniqueValues返回的值类型都变成了字符串，此处转回number类型
      if (state.isNumberValue || state.isUniqueField) {
        // 获取当前字段信息，如果为string类型不做转换
        const fieldItem = validFields.value.find(field => field.name === props.expression.field)
        if (fieldItem.type !== 'string') {
          result = result.map(item => {
            return Number(item)
          })
        }
      }
      state.valueOptions = result
    }
  }

  function _resetValue() {
    if (isBetweenOperator.value) {
      props.expression.value = [null, null]
    } else {
      props.expression.value = null
    }
  }

  return {
    ...toRefs(state),
    // 下面是计算属性
    validFields,
    validOperators,
    isBetweenOperator,
    isNullOperator,
    // 下面是方法
    handleExpressionChange
  }
}
