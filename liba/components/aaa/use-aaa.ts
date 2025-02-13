import type { SetupContext } from 'vue'
import type { AaaProps, AaaEmits } from './types'

export const useAaa = (props: AaaProps, emit: SetupContext<AaaEmits>['emit']) => {
  console.log(props)
  console.log(emit)

  const handleClick = (evt: MouseEvent) => {
    emit('click', evt)
  }

  return {
    handleClick
  }
}
