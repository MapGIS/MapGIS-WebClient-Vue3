import { reactive, watch } from 'vue'
import type { SetupContext } from 'vue'
import type { ExportFileModalProps, ExportFileModalEmits } from './types'

export const useExportFileModal = (
  props: ExportFileModalProps,
  emit: SetupContext<ExportFileModalEmits>['emit'],
  formRef
) => {
  const formState = reactive({
    fileName: props.fileName,
    fileType: props.fileType
  })

  const rules = {
    fileName: [{ required: true, message: '请输入文件名称', trigger: ['change', 'blur'] }],
    fileType: [{ required: true, message: '请选择文件类型', trigger: ['change', 'blur'] }]
  }

  watch(
    () => props.fileName,
    val => {
      formState.fileName = val
    }
  )

  watch(
    () => props.fileType,
    val => {
      formState.fileType = val
    }
  )

  function handleCancel() {
    emit('cancel')
  }

  function handleOk() {
    formRef.value
      .validate()
      .then(() => {
        emit('ok', {
          ...formState
        })
      })
      .catch(error => {
        console.log('error', error)
      })
  }
  return { formState, rules, handleCancel, handleOk }
}
