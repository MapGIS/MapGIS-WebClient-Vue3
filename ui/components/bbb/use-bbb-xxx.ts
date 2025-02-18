import type { SetupContext } from 'vue'
import type { BbbXxxProps, BbbXxxEmits } from './types'

export const useBbbXxx = (props: BbbXxxProps, emit: SetupContext<BbbXxxEmits>['emit']) => {
  console.log(props)
  console.log(emit)

  return {}
}
