import type { SetupContext } from 'vue'
import type { VvvProps, VvvEmits } from './types'

export const useVvv = (props: VvvProps, emit: SetupContext<VvvEmits>['emit']) => {
  console.log(props)
  console.log(emit)

  return {}
}
