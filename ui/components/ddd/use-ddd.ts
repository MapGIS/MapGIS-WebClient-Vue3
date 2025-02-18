import type { SetupContext } from 'vue'
import type { DddProps, DddEmits } from './types'

export const useDdd = (props: DddProps, emit: SetupContext<DddEmits>['emit']) => {
  console.log(props)
  console.log(emit)

  return {}
}
