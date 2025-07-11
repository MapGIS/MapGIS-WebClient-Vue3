import { reactive, toRefs, computed, watch, onMounted } from 'vue'
import { useView } from '@mapgis/webclient-vue3-common-hooks'
import type { LayerService } from '@mapgis/webclient-vue3-common-utils'
import { findLoadedLayerAsync, createLayerService, LayerGeometryType } from '@mapgis/webclient-vue3-common-utils'

export const useTheme = (
  props,
  emit,
  options?: {
    createRenderer
    checkRendererValid
  }
) => {
  const { zondy, map, viewState } = useView()
  const { RendererType, SymbolType } = zondy.enum

  // 状态数据
  const themeState = reactive({
    fields: props.fields,
    hasFormWrapper: props.hasFormWrapper,
    supportedThemeTypes: [],
    geometryType: LayerGeometryType.null,
    renderer: null,
    // 渲染器是否是自己创建的
    isRendererCreatedBySelf: false
  })

  // 专题图图层
  let themeLayer
  // 图层服务
  let layerService: LayerService

  /**
   * 符号样式组件外层组件
   */
  const wrapperComponent = computed(() => (props.hasFormWrapper ? 'mapgis-ui-setting-form' : 'div'))

  /**
   * 是否支持指定类型的专题图
   */
  const isThemeSupport = computed(() => {
    return themeType => {
      return themeState.supportedThemeTypes.includes(themeType)
    }
  })

  /**
   * 是否是简单专题图
   */
  const isSimpleTheme = computed(() => {
    return themeType => {
      return themeType === RendererType.simple
    }
  })

  /**
   * 是否是唯一值专题图
   */
  const isUniqueTheme = computed(() => {
    return themeType => {
      return themeType === RendererType.uniqueValue
    }
  })

  /**
   * 是否是范围专题图
   */
  const isRangeTheme = computed(() => {
    return themeType => {
      return themeType === RendererType.classBreak
    }
  })

  /**
   * 是否是等级符号专题图
   */
  const isGraduatedSymbolTheme = computed(() => {
    return themeType => {
      return themeType === RendererType.rank
    }
  })

  /**
   * 是否是点几何类型数据
   */
  const isPointGeometryType = computed(() => {
    return themeState.geometryType === LayerGeometryType.point
  })

  /**
   * 是否是线几何类型数据
   */
  const isLineGeometryType = computed(() => {
    return themeState.geometryType === LayerGeometryType.line
  })

  /**
   * 是否是区几何类型数据
   */
  const isPolygonGeometryType = computed(() => {
    return themeState.geometryType === LayerGeometryType.polygon
  })

  watch(
    () => props.layer,
    () => {
      _init()
    }
  )

  onMounted(() => {
    _init()
  })

  /**
   * 更新图层
   *
   * @param layer 图层
   */
  function updateLayer(layer) {
    themeLayer = layer

    // 更新图层后状态需要重置
    themeState.fields = []
    themeState.geometryType = LayerGeometryType.null
    themeState.supportedThemeTypes = []
    themeState.isRendererCreatedBySelf = false

    // 再初始化
    _initState()
  }

  /**
   * 更新渲染器，发送渲染器变化事件
   */
  function updateRenderer() {
    const renderer = zondy.renderer.BaseRenderer.fromJSON(themeState.renderer)

    emit('rendererChange', { renderer, rendererJSON: themeState.renderer })

    // 直接在此处将渲染器设置到layer上
    themeLayer.renderer = renderer
  }

  /**
   * 创建默认的渲染器符号
   *
   * @returns 符号对象
   */
  function createRendererSymbol() {
    switch (themeState.geometryType) {
      case LayerGeometryType.point:
        return new zondy.symbol.SimpleMarkerSymbol({
          color: new zondy.Color(213, 62, 79, 0.9),
          size: 14,
          outline: new zondy.symbol.SimpleLineSymbol({
            color: new zondy.Color(255, 255, 255, 1),
            width: 1
          })
        })
      case LayerGeometryType.line:
        return new zondy.symbol.SimpleLineSymbol({
          color: new zondy.Color(58, 177, 140, 1),
          width: 2
        })
      case LayerGeometryType.polygon:
        return new zondy.symbol.SimpleFillSymbol({
          color: new zondy.Color(137, 114, 162, 0.9),
          outline: new zondy.symbol.SimpleLineSymbol({
            color: new zondy.Color(255, 255, 255, 1),
            width: 1
          })
        })
    }

    return null
  }

  /**
   *
   * @param symbol 符号
   */
  function isRendererSymbolValid(symbol) {
    if (!symbol) {
      return false
    }

    const symbolType = symbol.type
    const srcSymbolJSON = symbol.toJSON()

    switch (themeState.geometryType) {
      case LayerGeometryType.point:
        if (symbolType === SymbolType.simpleMarker || symbolType === SymbolType.pictureMarker) {
          delete srcSymbolJSON.id
          delete srcSymbolJSON.outline?.id

          const defaultSimpleMarkerSymbolJSON = new zondy.symbol.SimpleMarkerSymbol().toJSON()
          delete defaultSimpleMarkerSymbolJSON.id
          delete defaultSimpleMarkerSymbolJSON.outline?.id

          if (JSON.stringify(srcSymbolJSON) === JSON.stringify(defaultSimpleMarkerSymbolJSON)) {
            return false
          }

          return true
        } else {
          return false
        }
      case LayerGeometryType.line:
        if (JSON.stringify(symbol.toJSON()) === JSON.stringify(new zondy.symbol.SimpleLineSymbol().toJSON())) {
          return false
        }

        if (symbolType === SymbolType.simpleLine) {
          delete srcSymbolJSON.id

          const defaultSimpleLineSymbolJSON = new zondy.symbol.SimpleLineSymbol().toJSON()
          delete defaultSimpleLineSymbolJSON.id

          if (JSON.stringify(srcSymbolJSON) === JSON.stringify(defaultSimpleLineSymbolJSON)) {
            return false
          }

          return true
        } else {
          return false
        }
      case LayerGeometryType.polygon:
        if (symbolType === SymbolType.simpleFill || symbolType === SymbolType.pictureFill) {
          delete srcSymbolJSON.id
          delete srcSymbolJSON.outline?.id

          const defaultSimpleFillSymbolJSON = new zondy.symbol.SimpleFillSymbol().toJSON()
          delete defaultSimpleFillSymbolJSON.id
          delete defaultSimpleFillSymbolJSON.outline?.id

          if (JSON.stringify(srcSymbolJSON) === JSON.stringify(defaultSimpleFillSymbolJSON)) {
            return false
          }

          return true
        } else {
          return false
        }
    }

    return false
  }

  /**
   * 有效字段名
   * @param fieldTypes 有效的字符类型数组
   */
  function getValidFieldNameByType(fieldTypes) {
    const validField = themeState.fields.find(field => fieldTypes.includes(field.type))

    if (validField) {
      return validField.name
    }

    return null
  }

  /**
   *
   *  获取唯一值
   * @param fieldName 字段名
   */
  function getUniqueValuesByFieldName(fieldName) {
    return layerService.getUniqueValues(fieldName)
  }

  /**
   * 获取分最大值和最小值
   * @param fieldName 字符名
   */
  function getMinMaxValuesByFieldName(fieldName) {
    return layerService.getMinMaxValue(fieldName)
  }

  /**
   * 符号颜色搭rgba的颜色字符串转换
   *
   * @param color 颜色
   * @returns 以rgba开头的颜色字符串
   */
  function symbolColor2Rgba(color) {
    if (color.toString().startsWith('rgba')) {
      return color
    } else {
      return `rgba(${color.red}, ${color.green}, ${color.blue}, ${color.alpha})`
    }
  }

  /**
   * 按照划分方式将最大最小值范围划分为指定的数量
   * @param min 最小值
   * @param max 最大值
   * @param count 划分个数
   * @param type 划分方式
   * @returns
   */
  function splitMinMaxValue(min, max, count, type = 'equalInterval') {
    if (count <= 0 || max < min) {
      return []
    }

    const intervals = []

    if (type === 'equalInterval') {
      const step = (max - min) / count

      for (let i = 0; i < count; i++) {
        const start = min + i * step
        const end = i === count - 1 ? max : min + (i + 1) * step

        intervals.push({
          min: start,
          max: end
        })
      }
    }

    return intervals
  }

  function _init() {
    findLoadedLayerAsync({
      layer: props.layer,
      layerId: '',
      sublayerId: '',
      view: viewState.view,
      zondy,
      map,
      callback: layer => {
        themeLayer = layer

        _initState()
      }
    })
  }

  /**
   * 初始化状态
   */
  async function _initState() {
    if (themeLayer) {
      layerService = createLayerService(themeLayer)
      if (layerService) {
        // 如果字段列表为空，则从图层中获取字段列表
        if (!themeState.fields || !themeState.fields.length) {
          themeState.fields = await layerService.getFields()
        }

        // 更新支持的专题图类型，这里只考虑了几何类型，并没有考虑字段的影响，比如如果该图层没有任何数值类型，是没办法创建分段专题图的
        themeState.geometryType = await layerService.getGeometryType()
        switch (themeState.geometryType) {
          case LayerGeometryType.point:
            themeState.supportedThemeTypes = [
              RendererType.simple,
              RendererType.uniqueValue,
              RendererType.classBreak,
              RendererType.rank
            ]
            break
          case LayerGeometryType.line:
            themeState.supportedThemeTypes = [RendererType.simple, RendererType.uniqueValue, RendererType.classBreak]
            break
          case LayerGeometryType.polygon:
            themeState.supportedThemeTypes = [RendererType.simple, RendererType.uniqueValue, RendererType.classBreak]
            break
        }

        // 对于各个专题图组件会传入options采可以初始化renderer
        if (options && options.checkRendererValid && options.createRenderer) {
          _initRenderer()
        }
      } else {
        themeState.fields = []
        themeState.geometryType = LayerGeometryType.null
        themeState.supportedThemeTypes = []
        themeState.isRendererCreatedBySelf = false
      }
    }
  }

  /**
   * 初始化专题图渲染器
   */
  async function _initRenderer() {
    // 如果图层中存在renderer，就检查是否符合专题图要求
    if (themeLayer.renderer) {
      // 必须确保renderer的类型和里面symbol的几何类型与图层一致
      if (isThemeSupport.value(themeLayer.renderer.type)) {
        if (options.checkRendererValid(themeLayer.renderer)) {
          themeState.renderer = themeLayer.renderer.toJSON()
          return
        }
      }
    }

    // 创建renderer
    const renderer = await options.createRenderer()
    if (renderer) {
      themeState.renderer = renderer.toJSON()
      themeState.isRendererCreatedBySelf = true

      // 创建后更新到图层上
      updateRenderer()
      return
    }

    // 置空
    themeState.renderer = null
  }

  return {
    ...toRefs(themeState),
    // 计算属性
    wrapperComponent,
    isThemeSupport,
    isSimpleTheme,
    isUniqueTheme,
    isRangeTheme,
    isGraduatedSymbolTheme,
    isPointGeometryType,
    isLineGeometryType,
    isPolygonGeometryType,
    // 方法
    updateLayer,
    updateRenderer,
    createRendererSymbol,
    isRendererSymbolValid,
    getValidFieldNameByType,
    getUniqueValuesByFieldName,
    getMinMaxValuesByFieldName,
    symbolColor2Rgba,
    splitMinMaxValue
  }
}
