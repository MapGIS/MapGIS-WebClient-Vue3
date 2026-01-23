import { toRefs, reactive, computed } from 'vue'
import { defaultAvailableFonts } from './types'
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

  const state = reactive({
    // 可选的字体列表
    availableFonts: props.availableFonts as string[]
  })

  // 初始化字体
  _initFont()

  /**
   * 是否显示背景颜色
   */
  const isBackgroundColorConfigurable = computed(() => _isFeatureConfigurable('backgroundColor'))

  /**
   * 是否显示字体样式设置项
   */
  const isFontStyleConfigurable = computed(() => _isFeatureConfigurable('fontStyle'))

  // 是否是2D模式
  const is2DMode = computed(() => {
    return viewState.viewMode === '2D'
  })

  /**
   * 检查特定配置项是否在当前环境下可配置
   * @param feature 特性名称
   */
  function _isFeatureConfigurable(feature: string): boolean {
    if (isSimpleTextSymbol.value) {
      if (viewState.engine === EngineEnum.MapboxGL) {
        // 可以扩展更多引擎限制规则
        const mapboxglUnsupportFeatures = ['backgroundColor', 'fontStyle']
        if (mapboxglUnsupportFeatures.includes(feature)) {
          return false
        }
      }
    }
    return true
  }

  /**
   * 初始化字体
   */
  function _initFont() {
    // 初始化默认的字体列表
    if (!state.availableFonts?.length) {
      state.availableFonts = [...defaultAvailableFonts]
    }

    // 默认选中的字体只能是当前symbol的字体, 如果可用字体列表没有，则加进去
    const symbolFont = symbol.value?.font.family
    if (symbolFont) {
      if (!state.availableFonts.includes(symbolFont)) {
        state.availableFonts.unshift(symbolFont)
      }
    } else {
      symbol.value.font.family = state.availableFonts[0]
    }
  }

  return {
    ...toRefs(state),
    symbol,
    is2DMode,
    wrapperComponent,
    textTypes,
    isTextSymbol,
    isSimpleTextSymbol,
    isMapGISTextSymbol,
    isBackgroundColorConfigurable,
    isFontStyleConfigurable,
    updateSymbol,
    updateSymbolType
  }
}
