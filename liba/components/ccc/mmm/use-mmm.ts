import type { SetupContext } from 'vue'
import type { MmmProps, MmmEmits } from './types'

export const useMmm = (props: MmmProps, emit: SetupContext<MmmEmits>['emit']) => {
  console.log(props)
  console.log(emit)

  return {}
}
