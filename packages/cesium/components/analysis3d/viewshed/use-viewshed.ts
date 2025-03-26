import {} from 'vue'
import type { SetupContext } from 'vue'
import type { ViewshedProps, ViewshedEmits } from './types'

export const useViewshed = (props: ViewshedProps, emit: SetupContext<ViewshedEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'props' and 'emit' variable starts being actually used in the future, please remove them.
  void props
  void emit

  return {}
}
