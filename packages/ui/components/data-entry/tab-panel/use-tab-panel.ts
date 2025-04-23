import { ref, watch } from 'vue'
import type { SetupContext } from 'vue'
import type { TabPanelProps, TabPanelEmits } from './types'

export const useTabPanel = (props: TabPanelProps, emit: SetupContext<TabPanelEmits>['emit']) => {
  const activeKey = ref(props.activeKey)

  watch(
    () => props.activeKey,
    newVal => {
      activeKey.value = newVal
    }
  )

  function handleTabClick(tab) {
    activeKey.value = tab.key
    emit('update:activeKey', tab.key)
    emit('change', tab)
  }

  return { activeKey, handleTabClick }
}
