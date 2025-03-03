import { computed } from 'vue'
import type { SetupContext } from 'vue'
import type { CollapseButtonProps, CollapseButtonEmits } from './types'

export const useCollapseButton = (props: CollapseButtonProps, emit: SetupContext<CollapseButtonEmits>['emit']) => {
  const syncedCollapsed = computed({
    get() {
      return props.collapsed
    },
    set(value) {
      emit('update:collapsed', value)
    }
  })

  const iconType = computed(() => {
    let icon
    switch (props.direction) {
      case 'left':
        icon = `${syncedCollapsed.value ? 'mapgis-left' : 'mapgis-right'}`
        break
      case 'right':
        icon = `${syncedCollapsed.value ? 'mapgis-right' : 'mapgis-left'}`
        break
      case 'top':
        icon = `${syncedCollapsed.value ? 'mapgis-up' : 'mapgis-down'}`
        break
      default:
        icon = `${syncedCollapsed.value ? 'mapgis-down' : 'mapgis-up'}`
        break
    }
    return icon
  })

  function handleClick() {
    syncedCollapsed.value = !syncedCollapsed.value
    emit('change', !syncedCollapsed.value)
  }

  return { iconType, handleClick }
}
