import {} from 'vue'
import type { SetupContext } from 'vue'
import type { ToolbarTitleProps, ToolbarTitleEmits } from './types'

export const useToolbarTitle = (props: ToolbarTitleProps, emit: SetupContext<ToolbarTitleEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'props' and 'emit' variable starts being actually used in the future, please remove them.
  void props
  void emit

  return {}
}
