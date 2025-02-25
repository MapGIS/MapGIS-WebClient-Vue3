import { computed, reactive, provide, watch, toRaw } from 'vue'
import type { SetupContext } from 'vue'
import type { ColorCheckboxGroupProps, ColorCheckboxGroupEmits } from './types'

export const useColorCheckboxGroup = (
  props: ColorCheckboxGroupProps,
  emit: SetupContext<ColorCheckboxGroupEmits>['emit']
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'props' and 'emit' variable starts being actually used in the future, please remove them.
  void props
  void emit

  const values = reactive([...props.defaultValues])
  const options = reactive([])

  provide('groupContext', { multiple: props.multiple, defaultValues: props.defaultValues, options, handleChange })

  const colors = computed(() => {
    const colors = []
    values.forEach(value => {
      const findOption = options.find(item => item.value === value)

      if (findOption.sChecked) {
        colors.push(findOption.color)
      }
    })
    return colors
  })

  watch(values, () => {
    emit('change', toRaw(values), colors.value)
  })

  function handleChange({ value, checked }) {
    if (!checked) {
      if (values.indexOf(value) > -1) {
        const newValues = values.filter(item => item !== value)
        values.splice(0, values.length, ...newValues)
      }
    } else {
      if (!props.multiple) {
        values.splice(0, values.length, [value])
        options.forEach(item => {
          if (item.value !== value) {
            item.sChecked = false
          }
        })
      } else {
        values.push(value)
      }
    }
  }

  return { options, handleChange }
}
