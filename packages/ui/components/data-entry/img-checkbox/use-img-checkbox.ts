import { ref, inject, watch } from 'vue'
import type { SetupContext } from 'vue'
import type { ImgCheckboxProps, ImgCheckboxEmits } from './types'

export const useImgCheckbox = (props: ImgCheckboxProps, emit: SetupContext<ImgCheckboxEmits>['emit']) => {
  const groupContext = inject('groupContext', null)
  const sChecked = ref(initChecked())

  if (groupContext) {
    if (groupContext.defaultValues.length > 0) {
      sChecked.value = groupContext.defaultValues.indexOf(props.value) >= 0
    }
    groupContext.options.push({ sChecked, value: props.value })
  }

  watch(sChecked, () => {
    const value = {
      value: props.value,
      checked: sChecked.value
    }
    emit('change', value)
    if (groupContext) {
      groupContext.handleChange(value)
    }
  })

  function toggle() {
    if (groupContext) {
      if (groupContext.multiple || !sChecked.value) {
        sChecked.value = !sChecked.value
      }
    } else {
      sChecked.value = !sChecked.value
    }
  }

  function initChecked() {
    if (!groupContext) {
      return props.checked
    } else if (groupContext.multiple) {
      return groupContext.defaultValues.indexOf(props.value) > -1
    } else {
      return groupContext.defaultValues[0] === props.value
    }
  }

  return { sChecked, toggle }
}
