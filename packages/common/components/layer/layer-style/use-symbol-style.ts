import { reactive, watch, toRefs, onMounted } from 'vue'
import type { SetupContext } from 'vue'
import type { SymbolStyleProps, SymbolStyleEmits } from './types'
import { useView } from '@mapgis/webclient-vue3-common-hooks'
import crossMarker from './images/cross-marker.png'
import diamondMarker from './images/diamond-marker.png'
import squareMarker from './images/square-marker.png'
import triangleMarker from './images/triangle-marker.png'
import xMarker from './images/x-marker.png'
import backwardDiagonalFill from './images/backward-diagonal-fill.png'
import crossFill from './images/cross-fill.png'
import diagonalCrossFill from './images/diagonal-cross-fill.png'
import forwardDiagonalFill from './images/forward-diagonal-fill.png'
import horizontalFill from './images/horizontal-fill.png'
import verticalFill from './images/vertical-fill.png'
import dashDotLine from './images/dash-dot-line.png'
import dashLine from './images/dash-line.png'
import dotLine from './images/dot-line.png'
import longDashDotDotLine from './images/long-dash-dot-dot-line.png'
import longDashDotLine from './images/long-dash-dot-line.png'
import longDashLine from './images/long-dash-line.png'
import shortDashDotDotLine from './images/short-dash-dot-dot-line.png'
import shortDashDotLine from './images/short-dash-dot-line.png'
import shortDashLine from './images/short-dash-line.png'
import shortDotLine from './images/short-dot-line.png'

export const useSymbolStyle = (props: SymbolStyleProps, emit: SetupContext<SymbolStyleEmits>['emit']) => {
  const { zondy } = useView()
  const { Symbol } = zondy.symbol
  const { SymbolType } = zondy.enum

  void props
  void emit

  const _getStylePictureUrl = style => {
    let stylePictureUrl = ''
    if (style === 'solid' || style === 'circle') {
      return stylePictureUrl
    } else {
      switch (state.symbol.type) {
        case SymbolType.simpleMarker:
          stylePictureUrl = state.stylePictures[style + '_marker']
          break
        case SymbolType.simpleFill:
          stylePictureUrl = state.stylePictures[style + '_fill']
          break
        default:
          break
      }
      return stylePictureUrl
    }
  }

  // 初始化函数
  const _init = () => {
    state.symbol = Symbol.fromJSON(props.symbol)
    const stylePictureUrl = _getStylePictureUrl(state.symbol.style)
    state.symbolTypeClass = _getClassBySymbolType(state.symbol.type)
    state.symbolStyles = _getSymbolStylesBySymbolType(state.symbol.type)
    // 对于纯色样式SimpleFillSymbol和SimpleLineSymbol中的style值为solid，SimpleMarkerSymbol为circle
    if (state.symbol.style === 'solid' || state.symbol.style === 'circle') {
      state.symbolStyleType = 'solid'
      state.activeStyle = 'solid'
    } else {
      state.symbolStyleType = 'basic'
      state.activeStyle = state.symbol.style
    }
    emit('styleChanged', { symbolStyle: state.symbol.style, stylePictureUrl: stylePictureUrl, isChangeSymbol: false })
  }

  /**
   * 根据符号类型获取符号样式数组
   * @param {String} symbolType 符号类型
   * @return {Array<any>} 符号样式数组
   */
  const _getSymbolStylesBySymbolType = (symbolType: string): Array<any> => {
    switch (symbolType) {
      case SymbolType.simpleFill:
      default:
        return [
          {
            style: 'backward_diagonal',
            name: '左斜线样式',
            value: 'backward-diagonal'
          },
          {
            style: 'cross',
            name: '十字线样式',
            value: 'cross'
          },
          {
            style: 'diagonal_cross',
            name: '菱形线样式',
            value: 'diagonal-cross'
          },
          {
            style: 'forward_diagonal',
            name: '右斜线样式',
            value: 'forward-diagonal'
          },
          {
            style: 'horizontal',
            name: '水平线样式',
            value: 'horizontal'
          },
          {
            style: 'vertical',
            name: '竖直线样式',
            value: 'vertical'
          }
        ]
      case SymbolType.simpleLine:
        return [
          {
            style: 'dash',
            name: '虚线样式',
            value: 'dash'
          },
          {
            style: 'dash_dot',
            name: '虚线点样式',
            value: 'dash-dot'
          },
          {
            style: 'dot',
            name: '点样式',
            value: 'dot'
          },
          {
            style: 'long_dash',
            name: '长虚线样式',
            value: 'long-dash'
          },
          {
            style: 'long_dash_dot',
            name: '长虚线点样式',
            value: 'long-dash-dot'
          },
          {
            style: 'long_dash_dot_dot',
            name: '长虚线多点样式',
            value: 'long-dash-dot-dot'
          },
          {
            style: 'short_dash',
            name: '短虚线样式',
            value: 'short-dash'
          },
          {
            style: 'short_dash_dot',
            name: '短虚线点样式',
            value: 'short-dash-dot'
          },
          {
            style: 'short_dash_dot_dot',
            name: '短虚线多点样式',
            value: 'short-dash-dot-dot'
          },
          {
            style: 'short_dot',
            name: '短点样式',
            value: 'short-dot'
          }
        ]
      case SymbolType.simpleMarker:
        return [
          {
            style: 'square',
            name: '正方形样式',
            value: 'square'
          },
          {
            style: 'cross',
            name: '十字样式',
            value: 'cross'
          },
          {
            style: 'x',
            name: 'X样式',
            value: 'x'
          },
          {
            style: 'diamond',
            name: '菱形样式',
            value: 'diamond'
          },
          {
            style: 'triangle',
            name: '三角形样式',
            value: 'triangle'
          }
        ]
    }
  }

  /**
   * 根据符号类型获取符号样式需要的class名称
   * @param {String} symbolType 符号类型
   * @return {String} 符号样式需要的class名称
   */
  const _getClassBySymbolType = (symbolType: string): string => {
    switch (symbolType) {
      case SymbolType.simpleFill:
      default:
        return '_fill'
      case SymbolType.simpleLine:
        return '_line'
      case SymbolType.simpleMarker:
        return '_marker'
    }
  }

  /**
   * 选择符号样式
   * @param {any} symbolStyle 符号样式
   */
  const styleChanged = (symbolStyle: any) => {
    const stylePictureUrl = _getStylePictureUrl(symbolStyle.style)
    state.activeStyle = symbolStyle.style
    emit('styleChanged', { symbolStyle: symbolStyle.value, stylePictureUrl: stylePictureUrl, isChangeSymbol: true })
  }

  /**
   * 关闭面板
   */
  const closePanel = () => {
    emit('closed', {})
  }

  // 状态数据
  const state = reactive({
    symbol: null,
    symbolStyles: _getSymbolStylesBySymbolType(props.symbol.type),
    layoutType: 'table',
    symbolTypeClass: '_fill',
    symbolStyleType: 'solid',
    stylePictures: {
      cross_marker: crossMarker,
      diamond_marker: diamondMarker,
      square_marker: squareMarker,
      triangle_marker: triangleMarker,
      x_marker: xMarker,
      backward_diagonal_fill: backwardDiagonalFill,
      cross_fill: crossFill,
      diagonal_cross_fill: diagonalCrossFill,
      forward_diagonal_fill: forwardDiagonalFill,
      horizontal_fill: horizontalFill,
      vertical_fill: verticalFill,
      dash_dot_line: dashDotLine,
      dash_line: dashLine,
      dot_line: dotLine,
      long_dash_dot_dot_line: longDashDotDotLine,
      long_dash_dot_line: longDashDotLine,
      long_dash_line: longDashLine,
      short_dash_dot_dot_line: shortDashDotDotLine,
      short_dash_dot_line: shortDashDotLine,
      short_dash_line: shortDashLine,
      short_dot_line: shortDotLine
    },
    activeStyle: ''
  })

  // 监听symbol的变化
  watch(
    () => props.symbol,
    () => {
      debugger
      _init()
    }
  )

  onMounted(() => {
    _init()
  })

  return {
    ...toRefs(state),
    styleChanged,
    closePanel
  }
}
