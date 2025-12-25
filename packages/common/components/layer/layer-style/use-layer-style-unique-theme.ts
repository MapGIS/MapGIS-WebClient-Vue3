import { reactive, toRefs, computed } from 'vue'
import type { SetupContext } from 'vue'
import type { LayerStyleUniqueThemeProps, LayerStyleUniqueThemeEmits } from './types'
import { toRgbaStringWithAlpha } from '@mapgis/webclient-vue3-ui-utils'
import { useView, useTheme } from '@mapgis/webclient-vue3-common-hooks'
import { cloneDeep } from 'lodash-es'

export const useLayerStyleUniqueTheme = (
  props: LayerStyleUniqueThemeProps,
  emit: SetupContext<LayerStyleUniqueThemeEmits>['emit'],
  gradientColorSelectRef
) => {
  const { zondy } = useView()
  const {
    fields,
    renderer,
    isRendererCreatedBySelf,
    wrapperComponent,
    isUniqueTheme,
    isPointGeometryType,
    isLineGeometryType,
    isPolygonGeometryType,
    renderMode,
    updateRenderer,
    createRendererSymbol,
    isRendererSymbolValid,
    getValidFieldNameByType,
    getUniqueValuesByFieldName,
    symbolColor2Rgba
  } = useTheme(props, emit, {
    createRenderer: _createRenderer,
    checkRendererValid: _checkRendererValid
  })

  const { RendererType } = zondy.enum

  const state = reactive({
    activePanel: 'basic',
    supportedFieldTypes: ['long', 'short', 'int', 'string'],
    symbolGradientColor: '',
    symbolColorAlpha: 0.9
  })

  const validFields = computed(() => {
    return fields.value.filter(field => {
      return state.supportedFieldTypes.includes(field.type)
    })
  })

  const uniqueValueInfoItems = computed(() => {
    return renderer.value.uniqueValueInfos.map(uniqueValueInfo => {
      return {
        unique: uniqueValueInfo.value,
        config: {
          visible: uniqueValueInfo.visible,
          symbol: uniqueValueInfo.symbol
        }
      }
    })
  })

  async function handleFieldChange(field) {
    const newUniqueValueInfos = await _resetUniqueValueInfos(field, renderer.value.defaultSymbol)

    renderer.value.field = field
    renderer.value.uniqueValueInfos = newUniqueValueInfos

    // 需要更新渲染器的默认符号和单值符号
    _unifiedRendererInfo()

    updateRenderer()
  }

  function handleColorsChange(colors, isAuto) {
    state.symbolGradientColor = colors

    if (isRendererCreatedBySelf.value || !isAuto) {
      // 需要更新渲染器的默认符号和单值符号
      _unifiedRendererInfo()

      updateRenderer()
    }
  }

  function handleColorAlphaChange() {
    // 需要更新渲染器的默认符号和单值符号的透明度
    renderer.value.defaultSymbol.color = toRgbaStringWithAlpha(
      symbolColor2Rgba(renderer.value.defaultSymbol.color),
      state.symbolColorAlpha
    )

    renderer.value.uniqueValueInfos.forEach(item => {
      item.symbol.color = toRgbaStringWithAlpha(symbolColor2Rgba(item.symbol.color), state.symbolColorAlpha)
    })

    updateRenderer()
  }

  function handleDefaultSymbolChange({ symbolJSON }) {
    renderer.value.defaultSymbol = symbolJSON

    // 默认渲染器修改后，需要更新所有唯一值配置中的符号（除了颜色不能更新，因为颜色由渐变色控制）
    renderer.value.uniqueValueInfos.forEach(uniqueValueInfo => {
      const cloneSymbolJSON = cloneDeep(symbolJSON)
      uniqueValueInfo.symbol = { ...cloneSymbolJSON, color: uniqueValueInfo.symbol.color }
    })

    updateRenderer()
  }

  function handleUniqueValueVisibleChange(uniqueValueItem, { target: { checked } }) {
    const findUniqueValueInfo = renderer.value.uniqueValueInfos.find(
      uniqueValueInfo => uniqueValueInfo.value === uniqueValueItem.unique
    )

    if (findUniqueValueInfo) {
      findUniqueValueInfo.visible = checked
      updateRenderer()
    }
  }

  function handleUniqueValueSymbolChange(uniqueValueItem, { symbolJSON }) {
    const findUniqueValueInfo = renderer.value.uniqueValueInfos.find(
      uniqueValueInfo => uniqueValueInfo.value === uniqueValueItem.unique
    )

    if (findUniqueValueInfo) {
      findUniqueValueInfo.symbol = { ...symbolJSON }
      updateRenderer()
    }
  }
  /**
   * 创建专题图渲染器，需要根据几何类型来创建
   */
  async function _createRenderer() {
    const field = getValidFieldNameByType(state.supportedFieldTypes)
    const uniqueValueInfos = await _resetUniqueValueInfos(field, null)

    const renderer = new zondy.renderer.UniqueValueRenderer({
      field,
      defaultSymbol: createRendererSymbol(),
      uniqueValueInfos
    })

    // 需要更新渲染器的默认符号和单值符号
    _unifiedRendererInfo()

    return renderer
  }

  /**
   * 检查渲染器是否有效
   * @param checkedRenderer 待检查的渲染器
   */
  function _checkRendererValid(checkedRenderer) {
    if (checkedRenderer.type === RendererType.uniqueValue) {
      return isRendererSymbolValid(checkedRenderer.defaultSymbol)
    }

    return false
  }

  /**
   * 重置单值信息
   *
   * @param field 字段
   * @param defaultSymbol 默认符号
   * @returns
   */
  async function _resetUniqueValueInfos(field, defaultSymbol) {
    const uniqueValues = await getUniqueValuesByFieldName(field)
    const symbol = defaultSymbol ? defaultSymbol : createRendererSymbol()
    const uniqueValueInfos = uniqueValues.map(uniqueValue => {
      /*
       * feat(7438): MapBoxgl上IGS要素图层、WFS图层以及GeoJSON图层专题图设置后显示异常
       * 修改说明:
       * 1、克隆symbol对象后，删除其Id属性，symbol的Id属性通过后续的Renderer.fromJSON自行生成
       * 2、后续webclient-javascript库优化MapBoxgl专题图渲染逻辑后更新此处代码
       * 版权所有: 武汉中地数码科技有限公司
       * 修改人: 杨琨 2025-7-23
       */
      const symbolClone = cloneDeep(symbol)
      delete symbolClone.id
      return {
        value: uniqueValue,
        visible: true,
        symbol: symbolClone
      }
    })

    return uniqueValueInfos
  }

  /**
   * 统设渲染器信息，需要结合当前单值信息 + 当前的渐变颜色 + 当前的颜色透明度，调整默认符号和单值符号
   */
  function _unifiedRendererInfo() {
    if (!gradientColorSelectRef.value) {
      return
    }

    const colorSqeuence = gradientColorSelectRef.value.generateColorSequence(
      state.symbolGradientColor,
      state.symbolColorAlpha,
      renderer.value.uniqueValueInfos.length
    )

    // 将颜色序列的第一个颜色赋值给默认符号的颜色
    renderer.value.defaultSymbol.color = colorSqeuence[0]

    renderer.value.uniqueValueInfos.forEach((item, index) => {
      item.symbol.color = colorSqeuence[index]
    })
  }

  return {
    ...toRefs(state),
    renderer,
    renderMode,
    // 计算属性
    validFields,
    uniqueValueInfoItems,
    wrapperComponent,
    isUniqueTheme,
    isPointGeometryType,
    isLineGeometryType,
    isPolygonGeometryType,
    // 方法
    symbolColor2Rgba,
    handleFieldChange,
    handleColorsChange,
    handleColorAlphaChange,
    handleDefaultSymbolChange,
    handleUniqueValueVisibleChange,
    handleUniqueValueSymbolChange
  }
}
