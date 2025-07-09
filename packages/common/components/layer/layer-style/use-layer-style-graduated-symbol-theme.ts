import { reactive, toRefs, computed } from 'vue'
import type { SetupContext } from 'vue'
import type { LayerStyleGraduatedSymbolThemeProps, LayerStyleGraduatedSymbolThemeEmits } from './types'
import { useView, useTheme } from '@mapgis/webclient-vue3-common-hooks'

export const useLayerStyleGraduatedSymbolTheme = (
  props: LayerStyleGraduatedSymbolThemeProps,
  emit: SetupContext<LayerStyleGraduatedSymbolThemeEmits>['emit']
) => {
  const { zondy } = useView()
  const {
    fields,
    renderer,
    wrapperComponent,
    isGraduatedSymbolTheme,
    updateRenderer,
    createRendererSymbol,
    isRendererSymbolValid,
    getValidFieldNameByType,
    getMinMaxValuesByFieldName
  } = useTheme(props, emit, {
    createRenderer: _createRenderer,
    checkRendererValid: _checkRendererValid
  })

  const { RendererType } = zondy.enum

  const state = reactive({
    activePanel: 'basic',
    supportedFieldTypes: ['long', 'short', 'int', 'float', 'double'],
    symbolMinSize: 6,
    symbolMaxSize: 12
  })

  const validFields = computed(() => {
    return fields.value.filter(field => {
      return state.supportedFieldTypes.includes(field.type)
    })
  })

  async function handleFieldChange(field) {
    const rankDataInfo = await _resetRankDataValue(field)

    renderer.value.field = field
    renderer.value.minDataValue = rankDataInfo.minDataValue
    renderer.value.maxDataValue = rankDataInfo.maxDataValue

    updateRenderer()
  }

  function handleMinSizeChange() {
    renderer.value.minSize = state.symbolMinSize

    updateRenderer()
  }

  function handleMaxSizeChange() {
    renderer.value.maxSize = state.symbolMaxSize

    updateRenderer()
  }

  function handleDefaultSymbolChange({ symbolJSON }) {
    renderer.value.symbol = symbolJSON

    updateRenderer()
  }

  /**
   * 创建专题图渲染器，需要根据几何类型来创建
   */
  async function _createRenderer() {
    const field = getValidFieldNameByType(state.supportedFieldTypes)
    const rankDataValue = await _resetRankDataValue(field)

    const renderer = new zondy.renderer.RankRenderer({
      field,
      ...rankDataValue,
      minSize: state.symbolMinSize,
      maxSize: state.symbolMaxSize,
      symbol: createRendererSymbol()
    })

    return renderer
  }

  /**
   * 检查渲染器是否有效
   * @param checkedRenderer 待检查的渲染器
   */
  function _checkRendererValid(checkedRenderer) {
    if (checkedRenderer.type === RendererType.rank) {
      return isRendererSymbolValid(checkedRenderer.symbol)
    }

    return false
  }

  /**
   * 重置数据值
   *
   * @param field 字段
   * @returns
   */
  async function _resetRankDataValue(field) {
    const minMaxValues = await getMinMaxValuesByFieldName(field)

    return {
      minDataValue: minMaxValues.min,
      maxDataValue: minMaxValues.max
    }
  }

  return {
    ...toRefs(state),
    renderer,
    // 计算属性
    validFields,
    wrapperComponent,
    isGraduatedSymbolTheme,
    // 方法
    handleFieldChange,
    handleDefaultSymbolChange,
    handleMinSizeChange,
    handleMaxSizeChange
  }
}
