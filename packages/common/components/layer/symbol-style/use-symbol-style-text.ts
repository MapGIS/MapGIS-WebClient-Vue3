import { toRefs, reactive, computed } from 'vue'
import type { SetupContext } from 'vue'
import type { SymbolStyleTextProps, SymbolStyleTextEmits } from './types'
import { useView, useSymbol } from '@mapgis/webclient-vue3-common-hooks'
import { EngineEnum } from '@mapgis/webclient-vue3-common-utils'

export const useSymbolStyleText = (props: SymbolStyleTextProps, emit: SetupContext<SymbolStyleTextEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { viewState } = useView()

  const {
    symbol,
    wrapperComponent,
    textTypes,
    isTextSymbol,
    isSimpleTextSymbol,
    isMapGISTextSymbol,
    updateSymbol,
    updateSymbolType
  } = useSymbol(props, emit)

  const state = reactive({})

  /**
   * 是否显示背景颜色
   */
  const isBackgroundColorConfigurable = computed(() => {
    if (isSimpleTextSymbol.value) {
      // 当引擎类型为mapboxgl时，不支持该参数
      if (viewState.engine === EngineEnum.MapboxGL) {
        return false
      }
    }

    return true
  })

  /**
   * 是否显示边框
   */
  const isBorderLineConfigurable = computed(() => {
    if (isSimpleTextSymbol.value) {
      // 只有当引擎类型为leaflet时，才支持该参数
      if (viewState.engine === EngineEnum.Leaflet) {
        return true
      }
    }

    return false
  })

  return {
    ...toRefs(state),
    symbol,
    wrapperComponent,
    textTypes,
    isTextSymbol,
    isSimpleTextSymbol,
    isMapGISTextSymbol,
    isBackgroundColorConfigurable,
    isBorderLineConfigurable,
    updateSymbol,
    updateSymbolType
  }
}
