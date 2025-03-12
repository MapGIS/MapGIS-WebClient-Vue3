import { reactive, provide, watch, toRaw } from 'vue'
import type { SetupContext } from 'vue'
import type { ImgCheckboxGroupProps, ImgCheckboxGroupEmits } from './types'

export const useImgCheckboxGroup = (
  props: ImgCheckboxGroupProps,
  emit: SetupContext<ImgCheckboxGroupEmits>['emit']
) => {
  const values = reactive([...props.defaultValues])
  const options = reactive([])

  provide('groupContext', { multiple: props.multiple, defaultValues: props.defaultValues, options, handleChange })

  watch(values, () => {
    emit('change', toRaw(values))
  })

  function handleChange({ value, checked }) {
    if (!checked) {
      if (values.indexOf(value) > -1) {
        const newValues = values.filter(item => item !== value)
        values.splice(0, values.length, ...newValues)
      }
    } else {
      if (!props.multiple) {
        values.splice(0, values.length, value)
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
