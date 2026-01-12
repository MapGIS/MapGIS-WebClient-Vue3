import { toRefs, reactive, watch, computed } from 'vue'
import type { SetupContext } from 'vue'
import type { SymbolStyleMarkerProps, SymbolStyleMarkerEmits } from './types'
import { useView, useSymbol } from '@mapgis/webclient-vue3-common-hooks'
import {
  defaultSymbolTransparentColor,
  defaultSymbolOutlineColor,
  defaultSymbolOutlineWidth,
  getMarkerStyles,
  EngineEnum,
  SymbolRenderModeEnum
} from '@mapgis/webclient-vue3-common-utils'
import circleMarker from './images/circle-marker.png'
import squareMarker from './images/square-marker.png'
import diamondMarker from './images/diamond-marker.png'
import triangleMarker from './images/triangle-marker.png'
import crossMarkerMarker from './images/cross-marker.png'
import xMarker from './images/x-marker.png'

export const useSymbolStyleMarker = (
  props: SymbolStyleMarkerProps,
  emit: SetupContext<SymbolStyleMarkerEmits>['emit']
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { viewState } = useView()

  // 符号轮廓样式备份
  let outlineBack = null

  const {
    symbol,
    wrapperComponent,
    markerTypes,
    renderMode,
    isMarkerSymbol,
    isSimpleMarkerSymbol,
    isPictureMarkerSymbol,
    updateSymbol,
    updateSymbolType
  } = useSymbol(props, emit)

  const state = reactive({
    outline: symbol.value.outline !== null,
    stylePictures: {
      circle: circleMarker,
      square: squareMarker,
      diamond: diamondMarker,
      triangle: triangleMarker,
      cross: crossMarkerMarker,
      x: xMarker
    }
  })

  // ui上进行单独控制的symbol样式
  const specialSybolStyles = ['cross', 'x']

  /**
   * 是否显示偏移参数
   */
  const isOffsetConfigurable = computed(() => {
    // 任何情况均支持该参数
    return true
  })

  /**
   * 是否显示旋转角度参数
   */
  const isAngleConfigurable = computed(() => {
    if (isSimpleMarkerSymbol.value) {
      // 当引擎类型为mapboxgl，且渲染方式为客户端端渲染时，不支持该参数
      if (viewState.engine === EngineEnum.MapboxGL && renderMode.value === SymbolRenderModeEnum.Client) {
        return false
      }
    }

    return true
  })

  /**
   * 是否显示符号样式参数
   */
  const isStyleConfigurable = computed(() => {
    if (isSimpleMarkerSymbol.value) {
      // 当引擎类型为mapboxgl时，不支持该参数
      if (viewState.engine === EngineEnum.MapboxGL) {
        return false
      }
    }

    return true
  })

  /**
   * 是否显示图片大小参数
   */
  const isPictureSizeConfigurable = computed(() => {
    if (isPictureMarkerSymbol.value) {
      // 当引擎类型为mapboxgl时，显示调整图片大小的输入框
      if (viewState.engine === EngineEnum.MapboxGL) {
        return true
      }
    }

    // 当引擎类型为cesium或leaflet时，显示调整图片狂高的输入框
    return false
  })

  /**
   * 样式选择下拉框中显示的符号样式
   */
  const showMarkerStyles = computed(() => {
    // 获取符号样式
    const markerStyles = getMarkerStyles()

    // 关闭轮廓后不显示'+'和'x'
    if (!state.outline) {
      return markerStyles.filter(item => !specialSybolStyles.includes(item.value))
    }

    return markerStyles
  })

  /**
   * 是否禁用显示轮廓开关
   */
  const disabledShowOutlineSwitch = computed(() => {
    const symbolStyle = symbol.value.style

    // 选择'+'和'x'样式后不能关闭"显示轮廓"选项
    if (specialSybolStyles.includes(symbolStyle)) {
      return true
    }
    return false
  })

  watch(
    () => state.outline,
    () => {
      if (state.outline) {
        if (outlineBack) {
          symbol.value.outline = outlineBack
        } else {
          symbol.value.outline = { color: defaultSymbolOutlineColor, width: defaultSymbolOutlineWidth }
        }
      } else {
        outlineBack = symbol.value.outline
        symbol.value.outline = { color: defaultSymbolTransparentColor }
      }

      updateSymbol()
    }
  )

  return {
    ...toRefs(state),
    symbol,
    wrapperComponent,
    markerTypes,
    isMarkerSymbol,
    isSimpleMarkerSymbol,
    isPictureMarkerSymbol,
    isOffsetConfigurable,
    isAngleConfigurable,
    isStyleConfigurable,
    isPictureSizeConfigurable,
    showMarkerStyles,
    disabledShowOutlineSwitch,
    updateSymbol,
    updateSymbolType
  }
}
