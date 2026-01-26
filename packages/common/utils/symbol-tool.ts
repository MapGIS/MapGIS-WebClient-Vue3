export const defaultSymbolTransparentColor = 'rgba(255, 255, 255, 0)'
export const defaultSymbolOutlineColor = 'rgba(255, 0, 0, 1)'
export const defaultSymbolOutlineWidth = 2
import { EngineEnum } from '@mapgis/webclient-vue3-common-utils'

/**
 * 将符号对象转为组件需要的JSON对象
 * @param {any} symbol common库的符号对象，目前支持SimpleMarkerSymbol、PictureMarkerSymbol、SimpleLineSymbol、SimpleFillSymbol、PictureFillSymbol、TextSymbol、MapGISTextSymbol符号
 * @param {any} zondy zondy命名空间对象
 * @return {any} 组件需要的JSON对象
 */
export const formatSymbol = (symbol: any, zondy: any): any => {
  const { Symbol } = zondy.symbol
  const { SymbolType } = zondy.enum

  if (!(symbol instanceof zondy.symbol.Symbol)) {
    symbol = Symbol.fromJSON(symbol)
  }

  const symbolJSON = symbol.toJSON()

  // 修改symbolJSON适配color-picker组件
  switch (symbol.type) {
    case SymbolType.simpleFill:
      symbolJSON.color = _translateColor(symbolJSON.color)
      if (symbolJSON.outline) {
        symbolJSON.outline = { ...symbolJSON.outline, color: _translateColor(symbolJSON.outline.color) }
      }
      break
    case SymbolType.simpleLine:
      symbolJSON.color = _translateColor(symbolJSON.color)
      break
    case SymbolType.simpleMarker:
      symbolJSON.color = _translateColor(symbolJSON.color)
      if (symbolJSON.outline) {
        symbolJSON.outline = { ...symbolJSON.outline, color: _translateColor(symbolJSON.outline.color) }
      }
      break
    case SymbolType.mapgisText:
      symbolJSON.color = _translateColor(symbolJSON.color)
      symbolJSON.borderLineColor = symbolJSON.borderLineColor
        ? _translateColor(symbolJSON.borderLineColor)
        : defaultSymbolTransparentColor
      symbolJSON.backgroundColor = symbolJSON.backgroundColor
        ? _translateColor(symbolJSON.backgroundColor)
        : defaultSymbolTransparentColor
      symbolJSON.haloColor = symbolJSON.haloColor
        ? _translateColor(symbolJSON.haloColor)
        : defaultSymbolTransparentColor
      symbolJSON.textShadowColor = symbolJSON.textShadowColor
        ? _translateColor(symbolJSON.textShadowColor)
        : defaultSymbolTransparentColor
      break
    case SymbolType.text:
      symbolJSON.color = _translateColor(symbolJSON.color)
      symbolJSON.borderLineColor = symbolJSON.borderLineColor
        ? _translateColor(symbolJSON.borderLineColor)
        : defaultSymbolTransparentColor
      symbolJSON.backgroundColor = symbolJSON.backgroundColor
        ? _translateColor(symbolJSON.backgroundColor)
        : defaultSymbolTransparentColor
      symbolJSON.haloColor = symbolJSON.haloColor
        ? _translateColor(symbolJSON.haloColor)
        : defaultSymbolTransparentColor
      break
    case SymbolType.pictureMarker:
      symbolJSON.color = _translateColor(symbolJSON.color)
      break
    case SymbolType.pictureFill:
      if (symbolJSON.outline) {
        symbolJSON.outline = { ...symbolJSON.outline, color: _translateColor(symbolJSON.outline.color) }
      }
      break
  }

  return symbolJSON
}

/**
 * 获取标记样式数组
 * @return 标记样式数组
 */
export const getMarkerStyles = () => {
  return [
    {
      label: '圆形',
      value: 'circle'
    },
    {
      label: '正方形',
      value: 'square'
    },
    {
      label: '菱形',
      value: 'diamond'
    },
    {
      label: '三角形',
      value: 'triangle'
    },
    {
      label: '十字',
      value: 'cross'
    },
    {
      label: 'X形',
      value: 'x'
    }
  ]
}

/**
 * 获取线样式数组
 * @param {Object} options 构造参数
 * @param {EngineEnum} [options.engine = EngineEnum.Cesium] 引擎类型
 * @return 线样式数组
 */
export const getLineStyles = options => {
  options = options || {}
  /*
   * fix(31001): Vue3-【基础标绘】-线标绘：有两种线样式设置不起效
   * 修改说明: 当引擎类型为Cesium时，隐藏不支持的线样式选项
   * 版权所有: 武汉中地数码科技有限公司
   * 修改人: 杨琨 2026-1-23
   */
  const { engine = EngineEnum.Cesium } = options
  if (engine === EngineEnum.Cesium) {
    return [
      {
        label: '实线',
        value: 'solid'
      },
      {
        label: '短点线',
        value: 'short-dot'
      },
      {
        label: '点线',
        value: 'dot'
      },
      {
        label: '短虚线',
        value: 'short-dash'
      },
      {
        label: '虚线',
        value: 'dash'
      },
      {
        label: '长虚线',
        value: 'long-dash'
      }
    ]
  } else {
    return [
      {
        label: '实线',
        value: 'solid'
      },
      {
        label: '短点线',
        value: 'short-dot'
      },
      {
        label: '点线',
        value: 'dot'
      },
      {
        label: '短虚线',
        value: 'short-dash'
      },
      {
        label: '虚线',
        value: 'dash'
      },
      {
        label: '长虚线',
        value: 'long-dash'
      },
      {
        label: '短点划线',
        value: 'short-dash-dot'
      },
      {
        label: '点划线',
        value: 'dash-dot'
      },
      {
        label: '长点划线',
        value: 'long-dash-dot'
      },
      {
        label: '短双点划线',
        value: 'short-dash-dot-dot'
      },
      {
        label: '长双点划线',
        value: 'long-dash-dot-dot'
      }
    ]
  }
}

/**
 * 获取填充样式数组
 * @return 填充样式数组
 */
export const getFillStyles = () => {
  return [
    {
      label: '无填充',
      value: 'none'
    },
    {
      label: '实心填充',
      value: 'solid'
    },
    {
      label: '正斜线',
      value: 'forward-diagonal'
    },
    {
      label: '反斜线',
      value: 'backward-diagonal'
    },
    {
      label: '十字交叉',
      value: 'cross'
    },
    {
      label: '斜十字',
      value: 'diagonal-cross'
    },
    {
      label: '水平线',
      value: 'horizontal'
    },
    {
      label: '垂直线',
      value: 'vertical'
    }
  ]
}

const _translateColor = color => {
  return 'rgba(' + color.red + ',' + color.green + ',' + color.blue + ',' + color.alpha + ')'
}

// 符号渲染模式枚举
export enum SymbolRenderModeEnum {
  Client = 'client',
  Server = 'server'
}
