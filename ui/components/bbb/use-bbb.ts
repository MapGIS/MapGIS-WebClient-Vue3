import type { SetupContext } from 'vue'
import type { BbbProps, BbbEmits } from './types'

export const useBbb = (props: BbbProps, emit: SetupContext<BbbEmits>['emit']) => {
  console.log(props)
  console.log(emit)

  return {}
}
