import { ref, watch } from 'vue'
import type { SetupContext } from 'vue'
import type { InputNumberPanelProps, InputNumberPanelEmits } from './types'

export const useInputNumberPanel = (
  props: InputNumberPanelProps,
  emit: SetupContext<InputNumberPanelEmits>['emit']
) => {
  const number = ref(props.value || 0)

  watch(
    () => props.value,
    newVal => {
      number.value = newVal
    }
  )

  watch(number, newVal => {
    emit('update:value', newVal)
    emit('change', newVal)
  })

  return { number }
}
