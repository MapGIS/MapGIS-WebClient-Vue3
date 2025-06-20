import { toRefs, reactive, watch, computed } from 'vue'
import type { SetupContext } from 'vue'
import type { SymbolStyleMarkerProps, SymbolStyleMarkerEmits } from './types'
import { useView, useSymbol } from '@mapgis/webclient-vue3-common-hooks'
import {
  defaultSymbolTransparentColor,
  defaultSymbolOutlineColor,
  defaultSymbolOutlineWidth,
  getMarkerStyles,
  EngineEnum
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

  const {
    symbol,
    wrapperComponent,
    markerTypes,
    isMarkerSymbol,
    isSimpleMarkerSymbol,
    isPictureMarkerSymbol,
    updateSymbol,
    updateSymbolType
  } = useSymbol(props, emit)

  const state = reactive({
    outline: symbol.value.outline !== null,
    markerStyles: getMarkerStyles(),
    stylePictures: {
      circle: circleMarker,
      square: squareMarker,
      diamond: diamondMarker,
      triangle: triangleMarker,
      cross: crossMarkerMarker,
      x: xMarker
    }
  })

  /**
   * 是否显示偏移参数
   */
  const isOffsetConfigurable = computed(() => {
    if (isSimpleMarkerSymbol.value) {
      // 当引擎类型为mapboxgl时，不支持该参数，当引擎类型为cesium且style为cicle时不支持该参数
      if (
        viewState.engine === EngineEnum.MapboxGL ||
        (viewState.engine === EngineEnum.Cesium && symbol.value.style === 'circle')
      ) {
        return false
      }
    } else if (isPictureMarkerSymbol.value) {
      // 当引擎类型为mapboxgl时，不支持该参数
      if (viewState.engine === EngineEnum.MapboxGL) {
        return false
      }
    }

    return true
  })

  /**
   * 是否显示旋转角度参数
   */
  const isAngleConfigurable = computed(() => {
    if (isSimpleMarkerSymbol.value) {
      // 当引擎类型为mapboxgl时，不支持该参数，当引擎类型为cesium且style为cicle时不支持该参数
      if (
        viewState.engine === EngineEnum.MapboxGL ||
        (viewState.engine === EngineEnum.Cesium && symbol.value.style === 'circle')
      ) {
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

  watch(
    () => state.outline,
    () => {
      if (state.outline) {
        symbol.value.outline = { color: defaultSymbolOutlineColor, width: defaultSymbolOutlineWidth }
      } else {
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
    updateSymbol,
    updateSymbolType
  }
}
