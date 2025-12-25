import { reactive, toRefs } from 'vue'
import type { SetupContext } from 'vue'
import type { LayerStyleSimpleThemeProps, LayerStyleSimpleThemeEmits } from './types'
import { useView, useTheme } from '@mapgis/webclient-vue3-common-hooks'

export const useLayerStyleSimpleTheme = (
  props: LayerStyleSimpleThemeProps,
  emit: SetupContext<LayerStyleSimpleThemeEmits>['emit']
) => {
  const { zondy } = useView()
  const {
    renderer,
    wrapperComponent,
    isSimpleTheme,
    renderMode,
    updateRenderer,
    createRendererSymbol,
    isRendererSymbolValid
  } = useTheme(props, emit, {
    createRenderer: _createRenderer,
    checkRendererValid: _checkRendererValid
  })

  const { RendererType } = zondy.enum

  const state = reactive({
    activePanel: 'symbol'
  })

  function handleSymbolChange({ symbolJSON }) {
    renderer.value.symbol = symbolJSON

    updateRenderer()
  }

  /**
   * 创建专题图渲染器，需要根据几何类型来创建
   */
  function _createRenderer() {
    const renderer = new zondy.renderer.SimpleRenderer({
      symbol: createRendererSymbol()
    })

    return renderer
  }

  function _checkRendererValid(checkedRenderer) {
    if (checkedRenderer.type === RendererType.simple) {
      return isRendererSymbolValid(checkedRenderer.symbol)
    }

    return false
  }

  return {
    ...toRefs(state),
    renderer,
    renderMode,
    // 计算属性
    wrapperComponent,
    isSimpleTheme,
    // 方法
    handleSymbolChange
  }
}
