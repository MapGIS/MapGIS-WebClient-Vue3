import {} from 'vue'
import type { SetupContext } from 'vue'
import type { BbbProps, BbbEmits } from './types'

export const useBbb = (props: BbbProps, emit: SetupContext<BbbEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'props' and 'emit' variable starts being actually used in the future, please remove them.
  void props
  void emit

  return {}
}
