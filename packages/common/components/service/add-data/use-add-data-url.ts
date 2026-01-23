import { reactive, toRefs } from 'vue'
import type { SetupContext } from 'vue'
import type { AddDataUrlProps, AddDataUrlEmits } from './types'
import { useView } from '@mapgis/webclient-vue3-common-hooks'
import { addLayerByOptions } from '@mapgis/webclient-vue3-common-utils'

export const useAddDataUrl = (props: AddDataUrlProps, emit: SetupContext<AddDataUrlEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'props' variable starts being actually used in the future, please remove them.
  void props

  const { zondy, map, viewState } = useView()

  const state = reactive({ enabledAddData: false, serviceInfo: null, showMode: props.showMode })

  // 在leaflet和mapboxgl引擎下，不需要显示3D服务
  if (viewState.viewMode === '2D') {
    state.showMode = '2D'
  }

  function handleServiceChange(serviceInfo) {
    state.serviceInfo = { ...serviceInfo }

    state.enabledAddData = serviceInfo.isServiceUrlValid && serviceInfo.serviceUrl && serviceInfo.serviceType
  }

  async function handleAddData() {
    // 点击后立即禁用按钮
    state.enabledAddData = false

    const layerOptions = {
      title: state.serviceInfo.suggestServiceName,
      type: state.serviceInfo.serviceType,
      url: state.serviceInfo.serviceUrl,
      tokenKey: state.serviceInfo.tokenKey,
      tokenValue: state.serviceInfo.tokenValue,
      tokenAttachType: state.serviceInfo.tokenAttachType
    }

    // 执行添加图层操作
    const newLayer = await addLayerByOptions(zondy, viewState.view, map, layerOptions)

    emit('add', { layerOptions, layer: newLayer })
  }

  return { ...toRefs(state), handleServiceChange, handleAddData }
}
