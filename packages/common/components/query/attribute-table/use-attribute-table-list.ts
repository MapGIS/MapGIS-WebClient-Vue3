import { computed, reactive, toRefs } from 'vue'
import type { SetupContext } from 'vue'
import type { AttributeTableListProps, AttributeTableListEmits } from './types'

export const useAttributeTableList = (
  props: AttributeTableListProps,
  emit: SetupContext<AttributeTableListEmits>['emit']
) => {
  // Here void operator is used to avoid TypeScript's used variable warning (ts(6133)).
  // If the 'props' and 'emit' variable starts being actually used in the future, please remove them.
  void props
  void emit

  const state = reactive({})

  const getLayerProperty = computed(() => {
    return (layer, property) => {
      return layer[property]
    }
  })

  function handleExport() {
    console.log('handleExport')
  }

  return {
    ...toRefs(state),
    getLayerProperty,
    handleExport
  }
}
