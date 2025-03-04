import { computed } from 'vue'
import type { SetupContext } from 'vue'
import type { PlacementProps, PlacementEmits } from './types'

export const usePlacement = (props: PlacementProps, emit: SetupContext<PlacementEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const style = computed(() => {
    const css: { margin?: string; zIndex?: number } = {}
    if (props.offset) {
      css.margin = `${props.offset[1]}px ${props.offset[0]}px`
    }

    css.zIndex = props.zIndex
    return css
  })

  return { style }
}
