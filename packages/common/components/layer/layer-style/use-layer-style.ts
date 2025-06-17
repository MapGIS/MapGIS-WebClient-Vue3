import { computed, reactive, toRefs, onBeforeMount, watch } from 'vue'
import type { SetupContext } from 'vue'
import type { LayerStyleProps, LayerStyleEmits } from './types'
import { findLayerByIdAsync } from '@mapgis/webclient-vue3-common-utils'
import { useView } from '@mapgis/webClient-vue3-common-hooks'
import { message } from 'ant-design-vue'
import randomRendererUrl from './images/random-renderer.png'
import simpleRendererUrl from './images/simple-renderer.png'
import uniqueValueRendererUrl from './images/unique-value-renderer.png'
import classBreakRendererUrl from './images/class-break-renderer.png'

export const useLayerStyle = (props: LayerStyleProps, emit: SetupContext<LayerStyleEmits>['emit'], layerSelectRef) => {
  const { map, zondy } = useView()
  const { LayerType, RendererType, GeometryType, SubLayerType } = zondy.enum
  void props
  void emit
  let layer

  // 运算符
  const symbols = ['+', '-', '*', '/', '=', '%', '>=', '<=', '>', '<', '!=', 'like', 'and', 'or', 'not']

  const defaultThemeStyleConfigs = {}
  defaultThemeStyleConfigs[RendererType.random] = {
    type: RendererType.random,
    name: '随机专题图',
    backgroundImage: randomRendererUrl,
    tips: '使用随机专题图来快速生成可视化显示信息',
    isChoosed: false
  }
  defaultThemeStyleConfigs[RendererType.simple] = {
    type: RendererType.simple,
    name: '统一专题图',
    backgroundImage: simpleRendererUrl,
    tips: '使用随机使用统一专题图绘制数据可以使您了解要素如何分布（是聚集还是离散），还可能会揭示其中隐藏的格局。 例如，在绘制武汉市的城市服务请求时，您会看到服务请求的分布，即大多数呼叫发生在市区商业区内专题图来快速生成可视化显示信息',
    isChoosed: false
  }
  defaultThemeStyleConfigs[RendererType.uniqueValue] = {
    type: RendererType.uniqueValue,
    name: '单值专题图',
    backgroundImage: uniqueValueRendererUrl,
    tips: '使用单值专题图显示各种类型的分类数据。 例如，您可以使用不同的颜色来表示不同公司的银行网点',
    isChoosed: false
  }
  defaultThemeStyleConfigs[RendererType.classBreak] = {
    type: RendererType.classBreak,
    name: '分段专题图',
    backgroundImage: classBreakRendererUrl,
    tips: '如果您拥有数值数据，可以使用分段专题图来反映计数或数量，以区分各要素。 有多种色带可供您使用；例如，由浅到深的简单色带适用于显示由低到高的数据值（如年龄、收入或比率）。 色带可应用于点、线和面。 例如，您可以使用由浅到深的色带来表示从低到高的宗地的市场价值。',
    isChoosed: false
  }

  // 图层类型
  const layerTypes = [LayerType.IGSFeature, LayerType.GeoJSON, LayerType.WFS, LayerType.M3DModelCache]
  const sceneSubLayerTypes = [
    SubLayerType.IGSVectorTileSub,
    SubLayerType.ArcGISVectorTileSub,
    SubLayerType.IGSMapImageSub,
    SubLayerType.IGSSceneSubM3DCache
  ]

  /**
   * 获取字段对应的数据类型的中文名
   * @param {String} type 字段对应的数据类型
   * @return {String} 字段对应的数据类型的中文名
   */
  const _getFieldTypeName = (type: string): string => {
    switch (type) {
      case 'string':
      default:
        return '字符串类型'
      case 'long':
        return '长整型'
      case 'double':
        return '双精度浮点型'
      case 'short':
        return '单精度浮点型'
    }
  }

  /**
   * 根据图层类型查询字段数组
   * */
  const _queryFields = () => {
    message.loading({ content: '请求中...', key: 'updatable' })
    switch (layer.type) {
      case LayerType.igsFeature:
        layer._featureServer
          .queryLayerInfo({
            layerId: layer.sublayerId
          })
          .then(result => {
            const fieldConfigs = []
            if (!result.data.fields) {
              result.data.fields = []
            }
            result.data.fields.forEach(field => {
              field.isChecked = false
              fieldConfigs.push(field)
            })
            state.fieldConfigs = Object.assign(fieldConfigs, state.fieldConfigs)
            message.success({ content: '字段信息请求完毕!', key: 'updatable', duration: 1 })
          })
        break
      default:
        message.success({ content: '不支持的图层类型：' + layer.type, key: 'updatable', duration: 1 })
        break
    }
  }

  /**
   * 获取专题图配置
   * @param {Boolean} isInit 是否在初始化时执行，在初始化时执行，把当前使用的专题图放到第一位
   * @return {Array<any>} 专题图配置
   */
  const _getThemeConfigs = (isInit: boolean): Array<any> => {
    let _themeConfigs = []
    if (state.layerJSON && state.layerJSON.renderer) {
      if (isInit) {
        _themeConfigs.push(defaultThemeStyleConfigs[state.layerJSON.renderer.type])
        _themeConfigs[0].isChoosed = true
        Object.keys(defaultThemeStyleConfigs).forEach(key => {
          if (state.layerJSON.renderer.type !== defaultThemeStyleConfigs[key].type) {
            defaultThemeStyleConfigs[key].isChoosed = false
            _themeConfigs.push(defaultThemeStyleConfigs[key])
          }
        })
      } else {
        Object.keys(state.themeConfigs).forEach(key => {
          state.themeConfigs[key].isChoosed = state.layerJSON.renderer.type === state.themeConfigs[key].type
          _themeConfigs.push(state.themeConfigs[key])
        })
      }
    } else {
      Object.keys(defaultThemeStyleConfigs).forEach(key => {
        defaultThemeStyleConfigs[key].isChoosed = false
        _themeConfigs.push(defaultThemeStyleConfigs[key])
      })
    }
    return _themeConfigs
  }

  /**
   * 渲染器改变事件
   * @param {Object} payload
   * @param {any} [payload.renderer] 渲染器对象
   */
  const _rendererChanged = (payload: { renderer?: any }) => {
    if (layer) {
      const choosedFields = state.fieldConfigs.filter(field => {
        return field.isChecked
      })
      if (choosedFields.length > 1 && payload.renderer.type === RendererType.classBreak) {
        payload.renderer.normalizationType = 'field'
        payload.renderer.normalizationField = choosedFields[1].name
      }
      layer.renderer = payload.renderer
      layer.renderer.field = choosedFields[0].name
      state.layerJSON = layer.toJSON()
      state.themeConfigs = _getThemeConfigs(false)
    }
  }

  /**
   * 初始化组件相关配置文件
   * @param {any} findLayer common的图层对象
   * */
  const _initConfigs = (findLayer: any) => {
    if (findLayer) {
      layer = findLayer
      state.layerJSON = layer.toJSON()
      if (layer.renderer) {
        if (layer.extendProps && layer.extendProps.choosedFields) {
          state.fieldConfigs = layer.extendProps.choosedFields
        } else {
          state.fieldConfigs = [
            {
              isChecked: true,
              name: state.layerJSON.renderer.field
            }
          ]
        }
      }
      state.themeConfigs = _getThemeConfigs(true)
      if (layer.extendProps) {
        state.classBreakMode = layer.extendProps.classBreakMode
      }
    }
  }

  // 初始化组件
  const _init = () => {
    state.themeConfigs = _getThemeConfigs(false)
    state.layerJSON = { renderer: {} }
    findLayerByIdAsync({
      layerId: props.layerId,
      sublayerId: props.sublayerId,
      map,
      callback: findLayer => {
        _initConfigs(findLayer)
      }
    })
  }

  /**
   * 更新分段模式
   * @param {Object} payload 事件对象
   * @param {any} [payload.renderer] 渲染器对象
   * @param {string} [payload.classBreakMode] 分段模式
   * @param {Number} [payload.classBreakLength] 分段长度
   * @param {Number} [payload.classBreakStep] 分段间隔数
   */
  const _classBreakModeChanged = (payload: {
    renderer?: any
    classBreakMode?: string
    classBreakLength?: number
    classBreakStep?: number
  }) => {
    const { renderer, classBreakMode, classBreakLength, classBreakStep } = payload
    if (!layer.extendProps) {
      layer.extendProps = {}
    }
    layer.extendProps.classBreakMode = classBreakMode
    layer.extendProps.classBreakLength = classBreakLength
    layer.extendProps.classBreakStep = classBreakStep
    _rendererChanged({ renderer })
  }

  /**
   * 更新字段表达式
   * @param {String} valueExpression 字段表达式字符串
   */
  const _changeValueExpression = (valueExpression: string) => {
    if (!state.layerJSON.loaded) {
      if (layer && layer.renderer) {
        layer.renderer.valueExpression = valueExpression
      }
    } else {
      message.warn('图层未加载完毕！')
    }
    state.showPanelType = 'chooseStyle'
  }

  /**
   * 根据图层类型和专题图类型来判断是否显示字段表达式
   */
  const _showValueExpression = () => {
    switch (state.layerJSON.type) {
      case LayerType.IGSFeature:
      case LayerType.GeoJSON:
      case LayerType.WFS:
        if (
          state.layerJSON.renderer.type === RendererType.uniqueValue ||
          state.layerJSON.renderer.type === RendererType.classBreak
        ) {
          return true
        }
      case SubLayerType.IGSMapImageSub:
        if (state.layerJSON.renderer.type === RendererType.classBreak) {
          return true
        }
      case LayerType.M3DModelCache:
      case SubLayerType.ArcGISVectorTileSub:
      case SubLayerType.IGSVectorTileSub:
      case SubLayerType.IGSSceneSubM3DCache:
      default:
        return false
    }
  }

  /**
   * 选择字段
   */
  const _chooseFields = () => {
    if (state.fieldConfigs.length > 0) {
      _rendererChanged({ renderer: state.layerJSON.renderer })
    }
    state.showPanelType = 'chooseStyle'
  }

  /**
   * 添加字段
   * @param {any} field 字段配置
   */
  const _addField = (field: any) => {
    const choosedFields = state.fieldConfigs.filter(field => {
      return field.isChecked
    })
    switch (state.layerJSON.type) {
      case LayerType.IGSFeature:
      case LayerType.GeoJSON:
      case LayerType.WFS:
        if (choosedFields.length > 2) {
          field.isChecked = false
          message.warn('最多支持选择两个字段！')
        }
        break
      case LayerType.M3DModelCache:
      case SubLayerType.ArcGISVectorTileSub:
      case SubLayerType.IGSVectorTileSub:
      case SubLayerType.IGSMapImageSub:
      case SubLayerType.IGSSceneSubM3DCache:
        if (choosedFields.length > 1) {
          field.isChecked = false
          message.warn('最多支持选择一个字段！')
        }
      default:
        message.warn('不支持的图层类型：' + state.layerJSON.type)
        break
    }
  }

  // 已选择的字段数目
  const choosedFieldLength = computed(() => {
    const choosedFields = state.fieldConfigs.filter(field => {
      return field.isChecked
    })
    return choosedFields.length
  })

  // 是否显示图层选择框
  const showLayerSelect = computed(() => {
    return !props.layer && !props.layerId
  })

  /**
   * 选择专题图
   * @param {String} type 专题图类型
   * */
  const _chooseRenderer = (type: string) => {
    if (layer) {
      // 随机专题图不需要显示设置面板
      if (type === RendererType.random) {
        layer.renderer = new zondy.renderer.RandomRenderer()
      }
      // 设置专题图并打开设置面板
      else {
        state.showPanelType = type
        if (layer.renderer && layer.renderer.type !== type) {
          // 根据不同几何类型设置不同符号
          let symbol
          switch (state.layerJSON.geometryType) {
            case GeometryType.polygon:
              symbol = new zondy.symbol.SimpleFillSymbol({
                color: new zondy.Color(255, 0, 0, 1),
                outline: new zondy.symbol.SimpleLineSymbol({
                  color: new zondy.Color(0, 0, 0, 1)
                })
              })
              break
            case GeometryType.point:
              symbol = new zondy.symbol.SimpleMarkerSymbol({
                color: new zondy.Color(255, 0, 0, 1),
                outline: new zondy.symbol.SimpleLineSymbol({
                  color: new zondy.Color(0, 0, 0, 1)
                })
              })
              break
            case GeometryType.lineString:
              symbol = new new zondy.symbol.SimpleLineSymbol({
                color: new zondy.Color(0, 0, 0, 1)
              })()
              break
            default:
              break
          }
          layer.renderer = zondy.renderer.BaseRenderer.fromJSON({
            type,
            symbol,
            defaultSymbol: symbol
          })
        }
      }
      state.layerJSON = layer.toJSON()
      state.themeConfigs = _getThemeConfigs(false)
      if (type !== RendererType.random) {
        state.themeConfigs = _getThemeConfigs(true)
      }
    }
  }

  /**
   * 根据选择的字段判断是否显示专题图
   * @param {String} type 专题图类型
   */
  const _showRenderer = (type: string) => {
    const choosedFields = state.fieldConfigs.filter(field => {
      return field.isChecked
    })
    if (choosedFields.length === 0) {
      if (type === RendererType.random) {
        return true
      }
    } else if (choosedFields.length === 1) {
      return true
    } else if (choosedFields.length === 2) {
      if (type === RendererType.classBreak) {
        return true
      }
    }
    return false
  }

  // 状态数据
  const state = reactive({
    // 字段配置文件
    fieldConfigs: [],
    // 要显示的面板类型
    showPanelType: 'chooseStyle',
    // 分段模式，分段专题图参数
    classBreakMode: null,
    // 图层JSON对象
    layerJSON: null,
    // 专题图配置
    themeConfigs: [],
    // 当前选中图层的id
    checkedLayerId: ''
  })

  // 监听layerId的变化
  watch(
    () => props.layerId,
    () => {
      _init()
    }
  )

  // 监听sublayerId的变化
  watch(
    () => props.sublayerId,
    () => {
      _init()
    }
  )

  // 监听layer的变化
  watch(
    () => props.layer,
    () => {
      _init()
    }
  )

  // 监听showPanelType的变化
  watch(
    () => state.showPanelType,
    showPanelType => {
      if (showPanelType === 'fieldPanel') {
        _queryFields()
      }
    }
  )

  // 监听fieldConfigs的变化
  watch(
    () => state.fieldConfigs,
    fieldConfigs => {
      if (layer) {
        if (!layer.extendProps) {
          layer.extendProps = {}
        }
        layer.extendProps.choosedFields = fieldConfigs
      }
    }
  )

  // 监听图层选择器选中图层的变化
  watch(
    () => state.checkedLayerId,
    () => {
      layer = layerSelectRef.value.getSelectLayers()[0]
      if (layer) {
        _initConfigs(layer)
      }
    }
  )

  // 初始化组件
  onBeforeMount(() => {
    _init()
  })

  return {
    ...toRefs(state),
    RendererType,
    choosedFieldLength,
    symbols,
    showLayerSelect,
    layerTypes,
    sceneSubLayerTypes,
    _getFieldTypeName,
    _rendererChanged,
    _classBreakModeChanged,
    _chooseFields,
    _changeValueExpression,
    _chooseRenderer,
    _showRenderer,
    _addField,
    _showValueExpression
  }
}
