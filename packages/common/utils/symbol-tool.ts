/**
 * 将符号对象转为组件需要的JSON对象
 * @param {any} symbol common库的符号对象，目前支持SimpleMarkerSymbol、PictureMarkerSymbol、SimpleLineSymbol、SimpleFillSymbol、PictureFillSymbol、TextSymbol、MapGISTextSymbol符号
 * @param {any} zondy zondy命名空间对象
 * @return {any} 组件需要的JSON对象
 */
export const formatSymbol = (symbol: any, zondy: any): any => {
  const { Symbol } = zondy.symbol
  const { SymbolType } = zondy.enum
  symbol = symbol ? Symbol.fromJSON(symbol) : Symbol.fromJSON({ type: SymbolType.simpleMarker })
  const symbolJSON = symbol.toJSON()
  // 修改symbolJSON适配color-picker组件
  switch (symbol.type) {
    case SymbolType.simpleFill:
      symbolJSON.alpha = symbolJSON.color.alpha * 100
      symbolJSON.color =
        'rgb(' + symbolJSON.color.red + ',' + symbolJSON.color.green + ',' + symbolJSON.color.blue + ')'
      symbolJSON.outline = {
        width: symbolJSON.outline.width,
        color:
          'rgb(' +
          symbolJSON.outline.color.red +
          ',' +
          symbolJSON.outline.color.green +
          ',' +
          symbolJSON.outline.color.blue +
          ')',
        style: symbolJSON.outline.style,
        alpha: symbolJSON.outline.color.alpha * 100
      }
      break
    case SymbolType.simpleLine:
      symbolJSON.alpha = symbolJSON.color.alpha * 100
      symbolJSON.color =
        'rgb(' + symbolJSON.color.red + ',' + symbolJSON.color.green + ',' + symbolJSON.color.blue + ')'
      break
    case SymbolType.simpleMarker:
      symbolJSON.alpha = symbolJSON.color.alpha * 100
      symbolJSON.color =
        'rgb(' + symbolJSON.color.red + ',' + symbolJSON.color.green + ',' + symbolJSON.color.blue + ')'
      symbolJSON.outline = {
        width: symbol.outline.width,
        color:
          'rgb(' + symbol.outline.color.red + ',' + symbol.outline.color.green + ',' + symbol.outline.color.blue + ')',
        style: symbol.outline.style,
        alpha: symbol.outline.color.alpha * 100
      }
      break
    case SymbolType.mapgisText:
      symbolJSON.color =
        'rgba(' +
        symbolJSON.color.red +
        ',' +
        symbolJSON.color.green +
        ',' +
        symbolJSON.color.blue +
        ',' +
        symbolJSON.color.alpha +
        ')'
      if (symbolJSON.borderLineColor) {
        symbolJSON.borderLineColor =
          'rgba(' +
          symbolJSON.borderLineColor.red +
          ',' +
          symbolJSON.borderLineColor.green +
          ',' +
          symbolJSON.borderLineColor.blue +
          ',' +
          symbolJSON.borderLineColor.alpha +
          ')'
      } else {
        symbolJSON.borderLineColor = 'rgba(255, 255, 255, 0)'
      }
      if (symbolJSON.backgroundColor) {
        symbolJSON.backgroundColor =
          'rgba(' +
          symbolJSON.backgroundColor.red +
          ',' +
          symbolJSON.backgroundColor.green +
          ',' +
          symbolJSON.backgroundColor.blue +
          ',' +
          symbolJSON.backgroundColor.alpha +
          ')'
      } else {
        symbolJSON.backgroundColor = 'rgba(255, 255, 255, 0)'
      }
      if (symbolJSON.haloColor) {
        symbolJSON.haloColor =
          'rgba(' +
          symbolJSON.haloColor.red +
          ',' +
          symbolJSON.haloColor.green +
          ',' +
          symbolJSON.haloColor.blue +
          ',' +
          symbolJSON.haloColor.alpha +
          ')'
      } else {
        symbolJSON.haloColor = 'rgba(255, 255, 255, 0)'
      }
      if (symbolJSON.textShadowColor) {
        symbolJSON.textShadowColor =
          'rgba(' +
          symbolJSON.textShadowColor.red +
          ',' +
          symbolJSON.textShadowColor.green +
          ',' +
          symbolJSON.textShadowColor.blue +
          ',' +
          symbolJSON.textShadowColor.alpha +
          ')'
      } else {
        symbolJSON.textShadowColor = 'rgba(255, 255, 255, 0)'
      }
      break
    case SymbolType.text:
      symbolJSON.color =
        'rgba(' +
        symbolJSON.color.red +
        ',' +
        symbolJSON.color.green +
        ',' +
        symbolJSON.color.blue +
        ',' +
        symbolJSON.color.alpha +
        ')'
      if (symbolJSON.borderLineColor) {
        symbolJSON.borderLineColor =
          'rgba(' +
          symbolJSON.borderLineColor.red +
          ',' +
          symbolJSON.borderLineColor.green +
          ',' +
          symbolJSON.borderLineColor.blue +
          ',' +
          symbolJSON.borderLineColor.alpha +
          ')'
      } else {
        symbolJSON.borderLineColor = 'rgba(255, 255, 255, 0)'
      }
      if (symbolJSON.backgroundColor) {
        symbolJSON.backgroundColor =
          'rgba(' +
          symbolJSON.backgroundColor.red +
          ',' +
          symbolJSON.backgroundColor.green +
          ',' +
          symbolJSON.backgroundColor.blue +
          ',' +
          symbolJSON.backgroundColor.alpha +
          ')'
      } else {
        symbolJSON.backgroundColor = 'rgba(255, 255, 255, 0)'
      }
      if (symbolJSON.haloColor) {
        symbolJSON.haloColor =
          'rgba(' +
          symbolJSON.haloColor.red +
          ',' +
          symbolJSON.haloColor.green +
          ',' +
          symbolJSON.haloColor.blue +
          ',' +
          symbolJSON.haloColor.alpha +
          ')'
      } else {
        symbolJSON.haloColor = 'rgba(255, 255, 255, 0)'
      }
      break
    case SymbolType.pictureMarker:
      symbolJSON.color =
        'rgba(' +
        symbolJSON.color.red +
        ',' +
        symbolJSON.color.green +
        ',' +
        symbolJSON.color.blue +
        ',' +
        symbolJSON.color.alpha +
        ')'
      break
    case SymbolType.pictureFill:
      if (symbolJSON.color) {
        symbolJSON.color =
          'rgba(' +
          symbolJSON.color.red +
          ',' +
          symbolJSON.color.green +
          ',' +
          symbolJSON.color.blue +
          ',' +
          symbolJSON.color.alpha +
          ')'
      } else {
        symbolJSON.color = 'rgba(255, 255, 255, 0)'
      }
      break
  }
  return symbolJSON
}

/**
 * 获取线样式数组
 * @return {Array<String>} 线样式数组
 */
export const getLineStyles = (): Array<string> => {
  return [
    'solid',
    'dash',
    'dash_dot',
    'dot',
    'long_dash',
    'long_dash_dot',
    'long_dash_dot_dot',
    'short_dash',
    'short_dash_dot',
    'short_dash_dot_dot',
    'short_dot'
  ]
}
