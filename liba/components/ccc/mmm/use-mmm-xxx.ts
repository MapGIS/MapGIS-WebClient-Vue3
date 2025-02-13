import type { SetupContext } from 'vue'
import type { MmmXxxProps, MmmXxxEmits } from './types'

export const useMmmXxx = (props: MmmXxxProps, emit: SetupContext<MmmXxxEmits>['emit']) => {
  console.log(props)
  console.log(emit)

  return {}
}
