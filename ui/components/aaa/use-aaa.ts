import {} from 'vue'
import type { SetupContext } from 'vue'
import type { AaaProps, AaaEmits } from './types'

export const useAaa = (props: AaaProps, emit: SetupContext<AaaEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'props' and 'emit' variable starts being actually used in the future, please remove them.
  void props
  void emit

  const handleClick = (evt: MouseEvent) => {
    emit('click', evt)
  }

  return {
    handleClick
  }
}
