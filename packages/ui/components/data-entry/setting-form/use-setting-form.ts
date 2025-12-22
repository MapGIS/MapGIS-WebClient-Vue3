import { computed } from 'vue'
import type { SetupContext } from 'vue'
import type { SettingFormProps, SettingFormEmits } from './types'

export const useSettingForm = (props: SettingFormProps, emit: SetupContext<SettingFormEmits>['emit'], formRef) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const formItemLayout = computed(() => {
    return props.layout === 'horizontal'
      ? {
          labelCol: props.itemLayout === 'grid' ? props.labelCol : { style: `width:${props.labelWidth}px` },
          wrapperCol:
            props.itemLayout === 'grid'
              ? props.wrapperCol
              : props.wrapperWidth === 'auto'
                ? { style: 'width:auto; flex:1' }
                : {
                    style: `width:${props.wrapperWidth}px; flex:1; display: flex; justify-content: flex-end`
                  }
        }
      : {}
  })

  const isFiexedWrapper = computed(() => {
    return props.layout === 'horizontal' && props.itemLayout !== 'grid' && props.wrapperWidth !== 'auto'
  })

  function clearValidate(...args: any[]) {
    return formRef.value?.clearValidate?.(...args)
  }

  function resetFields(...args: any[]) {
    return formRef.value?.resetFields?.(...args)
  }

  function scrollToField(...args: any[]) {
    return formRef.value?.scrollToField?.(...args)
  }

  function validate(...args: any[]) {
    return formRef.value?.validate?.(...args)
  }

  function validateFields(...args: any[]) {
    return formRef.value?.validateFields?.(...args)
  }

  return {
    formItemLayout,
    isFiexedWrapper,
    // 方法
    clearValidate,
    resetFields,
    scrollToField,
    validate,
    validateFields
  }
}
