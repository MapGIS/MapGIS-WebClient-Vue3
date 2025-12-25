import { reactive, toRefs, computed, watch } from 'vue'
import type { SetupContext } from 'vue'
import type { LayerStyleRangeThemeProps, LayerStyleRangeThemeEmits } from './types'
import { toRgbaStringWithAlpha } from '@mapgis/webclient-vue3-ui-utils'
import { useView, useTheme } from '@mapgis/webclient-vue3-common-hooks'
import { cloneDeep } from 'lodash-es'

export const useLayerStyleRangeTheme = (
  props: LayerStyleRangeThemeProps,
  emit: SetupContext<LayerStyleRangeThemeEmits>['emit'],
  gradientColorSelectRef
) => {
  const { zondy } = useView()
  const {
    fields,
    renderer,
    isRendererCreatedBySelf,
    wrapperComponent,
    isRangeTheme,
    isPointGeometryType,
    isLineGeometryType,
    isPolygonGeometryType,
    renderMode,
    updateRenderer,
    createRendererSymbol,
    isRendererSymbolValid,
    getValidFieldNameByType,
    getMinMaxValuesByFieldName,
    symbolColor2Rgba,
    splitMinMaxValue
  } = useTheme(props, emit, {
    createRenderer: _createRenderer,
    checkRendererValid: _checkRendererValid
  })

  const { RendererType } = zondy.enum

  const state = reactive({
    activePanel: 'basic',
    supportedFieldTypes: ['long', 'short', 'int', 'float', 'double'],
    // 分段数，默认为5
    classBreakCount: 5,
    symbolGradientColor: '',
    symbolColorAlpha: 0.9
  })

  const validFields = computed(() => {
    return fields.value.filter(field => {
      return state.supportedFieldTypes.includes(field.type)
    })
  })

  const classBreakInfoItems = computed(() => {
    return renderer.value.classBreakInfos.map(classBreakInfo => {
      return {
        min: classBreakInfo.minValue,
        max: classBreakInfo.maxValue,
        config: {
          visible: classBreakInfo.visible,
          symbol: classBreakInfo.symbol
        }
      }
    })
  })

  watch(
    () => [renderer.value, renderer.value?.classBreakInfos],
    () => {
      if (
        renderer.value &&
        renderer.value.classBreakInfos &&
        state.classBreakCount !== renderer.value.classBreakInfos.length
      ) {
        state.classBreakCount = renderer.value.classBreakInfos.length
      }
    }
  )

  async function handleFieldChange(field) {
    const newClassBreakInfos = await _resetClassBreakInfos(field, renderer.value.defaultSymbol)

    renderer.value.field = field
    renderer.value.classBreakInfos = newClassBreakInfos

    // 需要更新渲染器的默认符号和单值符号
    _unifiedRendererInfo()

    updateRenderer()
  }

  async function handleClassBreakCountChange() {
    const newClassBreakInfos = await _resetClassBreakInfos(renderer.value.field, renderer.value.defaultSymbol)

    renderer.value.classBreakInfos = newClassBreakInfos

    // 需要更新渲染器的默认符号和单值符号
    _unifiedRendererInfo()

    updateRenderer()
  }

  function handleColorsChange(colors, isAuto) {
    state.symbolGradientColor = colors

    if (isRendererCreatedBySelf.value || !isAuto) {
      // 需要更新渲染器的默认符号和分段符号
      _unifiedRendererInfo()

      updateRenderer()
    }
  }

  function handleColorAlphaChange() {
    // 需要更新渲染器的默认符号和分段符号的透明度
    renderer.value.defaultSymbol.color = toRgbaStringWithAlpha(
      symbolColor2Rgba(renderer.value.defaultSymbol.color),
      state.symbolColorAlpha
    )

    renderer.value.classBreakInfos.forEach(item => {
      item.symbol.color = toRgbaStringWithAlpha(symbolColor2Rgba(item.symbol.color), state.symbolColorAlpha)
    })

    updateRenderer()
  }

  function handleDefaultSymbolChange({ symbolJSON }) {
    renderer.value.defaultSymbol = symbolJSON

    // 默认渲染器修改后，需要更新所有分段值配置中的符号（除了颜色不能更新，因为颜色由渐变色控制）
    renderer.value.classBreakInfos.forEach(classBreakInfo => {
      const cloneSymbolJSON = cloneDeep(symbolJSON)
      classBreakInfo.symbol = { ...cloneSymbolJSON, color: classBreakInfo.symbol.color }
    })

    updateRenderer()
  }

  function handleClassBreakVisibleChange(rangeValueItem, { target: { checked } }) {
    const findClassBreakValueInfo = renderer.value.classBreakInfos.find(
      classBreakInfo => classBreakInfo.minValue === rangeValueItem.min && classBreakInfo.maxValue === rangeValueItem.max
    )

    if (findClassBreakValueInfo) {
      findClassBreakValueInfo.visible = checked
      updateRenderer()
    }
  }

  function handleClassBreakSymbolChange(rangeValueItem, { symbolJSON }) {
    const findClassBreakValueInfo = renderer.value.classBreakInfos.find(
      classBreakInfo => classBreakInfo.minValue === rangeValueItem.min && classBreakInfo.maxValue === rangeValueItem.max
    )

    if (findClassBreakValueInfo) {
      findClassBreakValueInfo.symbol = { ...symbolJSON }
      updateRenderer()
    }
  }

  function handleBreakInfoItemsChange(classBreakInfoItems) {
    // 在这里只考虑最大最小值的变化，因为符号和可见性有单独的方法响应，如果最大最小值都是一样的，则不进行更新
    // 比较classBreakInfos里面的minValue和maxValue与classBreakInfoItems里面的min和max，是否都一致，一致则直接返回
    if (
      classBreakInfoItems.every(
        (item, index) =>
          item.min === renderer.value.classBreakInfos[index].minValue &&
          item.max === renderer.value.classBreakInfos[index].maxValue
      )
    ) {
      return
    }

    renderer.value.classBreakInfos = classBreakInfoItems.map(classBreakInfoItem => {
      return {
        minValue: classBreakInfoItem.min,
        maxValue: classBreakInfoItem.max,
        visible: classBreakInfoItem.config.visible,
        symbol: classBreakInfoItem.config.symbol
      }
    })

    updateRenderer()
  }

  /**
   * 创建专题图渲染器，需要根据几何类型来创建
   */
  async function _createRenderer() {
    const field = getValidFieldNameByType(state.supportedFieldTypes)
    const rangeValueInfos = await _resetClassBreakInfos(field, null)

    const renderer = new zondy.renderer.ClassBreakRenderer({
      field,
      defaultSymbol: createRendererSymbol(),
      classBreakInfos: rangeValueInfos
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
    if (checkedRenderer.type === RendererType.classBreak) {
      return isRendererSymbolValid(checkedRenderer.defaultSymbol)
    }

    return false
  }

  /**
   * 重置分段信息
   *
   * @param field 字段
   * @param defaultSymbol 默认符号
   * @returns
   */
  async function _resetClassBreakInfos(field, defaultSymbol) {
    const minMaxValues = await getMinMaxValuesByFieldName(field)
    const rangeValues = splitMinMaxValue(minMaxValues.min, minMaxValues.max, state.classBreakCount)
    const symbol = defaultSymbol ? defaultSymbol : createRendererSymbol()
    const rangeValueInfos = rangeValues.map(({ min, max }) => {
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
        minValue: min,
        maxValue: max,
        visible: true,
        symbol: symbolClone
      }
    })

    return rangeValueInfos
  }

  /**
   * 统设渲染器信息，需要结合当前分段信息 + 当前的渐变颜色 + 当前的颜色透明度，调整默认符号和单值符号
   */
  function _unifiedRendererInfo() {
    if (!gradientColorSelectRef.value) {
      return
    }

    // 这里的classBreakCount数量和classBreakInfos数量一致
    const colorSqeuence = gradientColorSelectRef.value.generateColorSequence(
      state.symbolGradientColor,
      state.symbolColorAlpha,
      state.classBreakCount
    )

    // 将颜色序列的第一个颜色赋值给默认符号的颜色
    renderer.value.defaultSymbol.color = colorSqeuence[0]

    renderer.value.classBreakInfos.forEach((item, index) => {
      item.symbol.color = colorSqeuence[index]
    })
  }

  return {
    ...toRefs(state),
    renderer,
    renderMode,
    // 计算属性
    validFields,
    classBreakInfoItems,
    wrapperComponent,
    isRangeTheme,
    isPointGeometryType,
    isLineGeometryType,
    isPolygonGeometryType,
    // 方法
    symbolColor2Rgba,
    handleFieldChange,
    handleClassBreakCountChange,
    handleColorsChange,
    handleColorAlphaChange,
    handleDefaultSymbolChange,
    handleClassBreakVisibleChange,
    handleClassBreakSymbolChange,
    handleBreakInfoItemsChange
  }
}
