import { toRefs, reactive, watch, computed } from 'vue'
import type { SetupContext } from 'vue'
import type { SymbolStyleFillProps, SymbolStyleFillEmits } from './types'
import { useView, useSymbol } from '@mapgis/webclient-vue3-common-hooks'
import {
  defaultSymbolTransparentColor,
  defaultSymbolOutlineColor,
  defaultSymbolOutlineWidth,
  getLineStyles,
  getFillStyles,
  EngineEnum,
  SymbolRenderModeEnum
} from '@mapgis/webclient-vue3-common-utils'
import noneFill from './images/none-fill.png'
import solidFill from './images/solid-fill.png'
import forwardDiagonalFill from './images/forward-diagonal-fill.png'
import backwardDiagonalFill from './images/backward-diagonal-fill.png'
import crossFill from './images/cross-fill.png'
import diagonalCrossFill from './images/diagonal-cross-fill.png'
import horizontalFill from './images/horizontal-fill.png'
import verticalFill from './images/vertical-fill.png'
import dashLine from './images/dash-line.png'
import dashDotLine from './images/dash-dot-line.png'
import dotLine from './images/dot-line.png'
import longDashDotDotLine from './images/long-dash-dot-dot-line.png'
import longDashDotLine from './images/long-dash-dot-line.png'
import longDashLine from './images/long-dash-line.png'
import shortDashDotDotLine from './images/short-dash-dot-dot-line.png'
import shortDashDotLine from './images/short-dash-dot-line.png'
import shortDashLine from './images/short-dash-line.png'
import shortDotLine from './images/short-dot-line.png'
import solidLine from './images/solid-line.png'

export const useSymbolStyleFill = (props: SymbolStyleFillProps, emit: SetupContext<SymbolStyleFillEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { zondy, viewState } = useView()
  const {
    symbol,
    wrapperComponent,
    fillTypes,
    renderMode,
    isFillSymbol,
    isSimpleFillSymbol,
    isPictureFillSymbol,
    updateSymbol,
    updateSymbolType
  } = useSymbol(props, emit)

  const { SymbolType } = zondy.enum

  // 符号轮廓样式备份
  let outlineBack = null

  const state = reactive({
    outline: symbol.value.outline !== null,
    fillStyles: getFillStyles(),
    fillStylePictures: {
      none: noneFill,
      solid: solidFill,
      'forward-diagonal': forwardDiagonalFill,
      'backward-diagonal': backwardDiagonalFill,
      cross: crossFill,
      'diagonal-cross': diagonalCrossFill,
      horizontal: horizontalFill,
      vertical: verticalFill
    },
    lineStyles: getLineStyles(),
    lineStylePictures: {
      dash: dashLine,
      'dash-dot': dashDotLine,
      dot: dotLine,
      'long-dash-dot-dot': longDashDotDotLine,
      'long-dash-dot': longDashDotLine,
      'long-dash': longDashLine,
      'short-dash-dot-dot': shortDashDotDotLine,
      'short-dash-dot': shortDashDotLine,
      'short-dash': shortDashLine,
      'short-dot': shortDotLine,
      solid: solidLine
    }
  })

  /**
   * 是否显示偏移参数
   */
  const isOffsetConfigurable = computed(() => {
    if (isPictureFillSymbol.value) {
      // 当引擎类型为cesium或mapboxgl，且渲染方式为客户端端渲染时，不支持该参数
      if (
        (viewState.engine === EngineEnum.Cesium || viewState.engine === EngineEnum.MapboxGL) &&
        renderMode.value === SymbolRenderModeEnum.Client
      ) {
        return false
      }
    }

    return true
  })

  /**
   * 是否显示图片大小参数
   */
  const isSizeConfigurable = computed(() => {
    if (isPictureFillSymbol.value) {
      // 当引擎类型为cesium，且渲染方式为客户端端渲染时，不支持该参数
      if (viewState.engine === EngineEnum.Cesium && renderMode.value === SymbolRenderModeEnum.Client) {
        return false
      }
    }

    return true
  })

  /**
   * 是否显轮廓样式参数
   */
  const isOutlineStyleConfigurable = computed(() => {
    // 当引擎类型为mapboxgl时，不支持该参数
    if (viewState.engine === EngineEnum.MapboxGL) {
      return false
    }
    return true
  })

  /**
   * 是否显轮廓宽度参数
   */
  const isOutlineWidthConfigurable = computed(() => {
    // 当引擎类型为mapboxgl时，不支持该参数
    if (viewState.engine === EngineEnum.MapboxGL) {
      return false
    }
    return true
  })

  /**
   * 是否显示缩放参数
   */
  const iSScaleConfigurable = computed(() => {
    // 当渲染方式为服务端渲染时，不支持该参数
    if (renderMode.value === SymbolRenderModeEnum.Server) {
      return false
    }
    return true
  })

  watch(
    () => state.outline,
    () => {
      if (state.outline) {
        if (outlineBack) {
          symbol.value.outline = outlineBack
        } else {
          symbol.value.outline = {
            type: SymbolType.simpleLine,
            color: defaultSymbolOutlineColor,
            width: defaultSymbolOutlineWidth,
            style: 'solid'
          }
        }
      } else {
        outlineBack = symbol.value.outline
        symbol.value.outline = { type: SymbolType.simpleLine, color: defaultSymbolTransparentColor }
      }

      updateSymbol()
    }
  )

  return {
    ...toRefs(state),
    symbol,
    wrapperComponent,
    fillTypes,
    isFillSymbol,
    isSimpleFillSymbol,
    isPictureFillSymbol,
    isOffsetConfigurable,
    isSizeConfigurable,
    isOutlineStyleConfigurable,
    isOutlineWidthConfigurable,
    iSScaleConfigurable,
    updateSymbol,
    updateSymbolType
  }
}
