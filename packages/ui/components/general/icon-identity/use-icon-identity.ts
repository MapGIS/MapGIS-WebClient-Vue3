import { computed } from 'vue'
import type { SetupContext } from 'vue'
import type { IconIdentityProps, IconIdentityEmits } from './types'

export const useIconIdentity = (props: IconIdentityProps, emit: SetupContext<IconIdentityEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove this line.
  void emit

  const isMapgisIconfont = computed(() => {
    return props.icon ? props.icon.startsWith('mapgis-') : false
  })

  const isSvg = computed(() => {
    if (props.icon && props.icon.indexOf('<svg') >= 0) {
      return true
    }

    return false
  })

  const isBase64 = computed(() => {
    if (props.icon && props.icon.indexOf('data:image') >= 0) {
      return true
    }

    return false
  })

  return { isMapgisIconfont, isSvg, isBase64 }
}
