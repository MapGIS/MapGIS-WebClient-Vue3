import { computed } from 'vue'
import type { SetupContext } from 'vue'
import type { ToolbarCommandProps, ToolbarCommandEmits } from './types'

export const useToolbarCommand = (props: ToolbarCommandProps, emit: SetupContext<ToolbarCommandEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const isIconIdentity = computed(() => {
    return props.icon
      ? props.icon.startsWith('<svg') ||
          props.icon.startsWith('data:image') ||
          props.icon.startsWith('/') ||
          props.icon.startsWith('http://') ||
          props.icon.startsWith('https://')
      : false
  })

  const isMapgisIconfont = computed(() => {
    return props.icon ? props.icon.startsWith('mapgis-') : false
  })

  return { isIconIdentity, isMapgisIconfont }
}
