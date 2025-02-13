import type { SetupContext } from 'vue'
import type { PppProps, PppEmits } from './types'

export const usePpp = (props: PppProps, emit: SetupContext<PppEmits>['emit']) => {
  console.log(props)
  console.log(emit)

  return {}
}
