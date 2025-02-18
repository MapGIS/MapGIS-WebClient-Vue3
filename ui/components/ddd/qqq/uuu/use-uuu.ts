import type { SetupContext } from 'vue'
import type { UuuProps, UuuEmits } from './types'

export const useUuu = (props: UuuProps, emit: SetupContext<UuuEmits>['emit']) => {
  console.log(props)
  console.log(emit)

  return {}
}
