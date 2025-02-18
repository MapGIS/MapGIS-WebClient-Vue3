import type { SetupContext } from 'vue'
import type { VvvXxxProps, VvvXxxEmits } from './types'

export const useVvvXxx = (props: VvvXxxProps, emit: SetupContext<VvvXxxEmits>['emit']) => {
  console.log(props)
  console.log(emit)

  return {}
}
