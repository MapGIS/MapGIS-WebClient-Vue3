import { ref, inject, watch } from 'vue'
import type { SetupContext } from 'vue'
import type { ColorCheckboxProps, ColorCheckboxEmits } from './types'

export const useColorCheckbox = (props: ColorCheckboxProps, emit: SetupContext<ColorCheckboxEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'props' and 'emit' variable starts being actually used in the future, please remove them.
  void props
  void emit

  const groupContext = inject('groupContext', null)
  const sChecked = ref(initChecked())

  if (groupContext) {
    groupContext.options.push({ sChecked, value: props.value, color: props.color })
  }

  watch(sChecked, () => {
    const value = {
      value: props.value,
      color: props.color,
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
