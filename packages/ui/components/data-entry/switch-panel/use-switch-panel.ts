import { ref, watch, computed, onMounted } from 'vue'
import type { SetupContext } from 'vue'
import type { SwitchPanelProps, SwitchPanelEmits } from './types'

export const useSwitchPanel = (props: SwitchPanelProps, emit: SetupContext<SwitchPanelEmits>['emit']) => {
  const maxHeight = ref<string | number>(40)
  const _checked = ref(props.checked)

  watch(
    () => {
      props.checked
    },
    () => {
      _checked.value = props.checked
    }
  )

  const formItemLayout = computed(() => {
    return props.layout === 'horizontal'
      ? {
          labelCol: props.labelCol,
          wrapperCol: props.wrapperCol
        }
      : {}
  })

  onMounted(() => {
    const { height = 'fit-content' } = props
    if (props.checked) {
      maxHeight.value = height
    }
  })

  function changeChecked(e) {
    const { height = 'fit-content' } = props

    if (_checked.value) {
      maxHeight.value = height
    } else {
      maxHeight.value = '0px'
    }

    emit('update:checked', e)
  }

  return { _checked, maxHeight, formItemLayout, changeChecked }
}
