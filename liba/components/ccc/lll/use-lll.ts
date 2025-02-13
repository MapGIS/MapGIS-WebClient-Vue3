import type { SetupContext } from 'vue'
import type { LllProps, LllEmits } from './types'

export const useLll = (props: LllProps, emit: SetupContext<LllEmits>['emit']) => {
  console.log(props)
  console.log(emit)

  return {}
}
