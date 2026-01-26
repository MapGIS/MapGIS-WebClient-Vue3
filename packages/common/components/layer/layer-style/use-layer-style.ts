import { reactive, toRefs, computed, watch, onMounted, shallowRef } from 'vue'
import type { SetupContext } from 'vue'
import type { LayerStyleProps, LayerStyleEmits } from './types'
import { useView, useTheme } from '@mapgis/webclient-vue3-common-hooks'
import {
  findLoadedLayerAsync,
  isSublayer,
  LayerGeometryType,
  SymbolRenderModeEnum
} from '@mapgis/webclient-vue3-common-utils'
import pointSimpleImg from './images/point-simple.png'
import pointUniqueImg from './images/point-unique.png'
import pointRangeImg from './images/point-range.png'
import pointGraduatedSymbolImg from './images/point-graduated-symbol.png'
import lineSimpleImg from './images/line-simple.png'
import lineUniqueImg from './images/line-unique.png'
import lineRangeImg from './images/line-range.png'
import polygonSimpleImg from './images/polygon-simple.png'
import polygonUniqueImg from './images/polygon-unique.png'
import polygonRangeImg from './images/polygon-range.png'

const simpleThemeTip = '采用单一符号信息配置图层中所有图元，强调数据的分布特征'
const uniqueThemeTip = '用不同的颜色或图案表示属性表中指定字段的每一个不同的值， 强调数据中的类别差异'
const rangeThemeTip = '根据每个属性值所在的分段范围赋予相应对象的显示风格，分析统计多个数值变量'
const graduatedSymbolThemeTip = '使用符号的大小来反映专题变量的每条记录，强调数据中的级别差异'
export const useLayerStyle = (props: LayerStyleProps, emit: SetupContext<LayerStyleEmits>['emit'], layerSelectRef) => {
  const { zondy, map, viewState } = useView()
  const {
    fields,
    supportedThemeTypes,
    geometryType,
    isSimpleTheme,
    isUniqueTheme,
    isRangeTheme,
    isGraduatedSymbolTheme,
    updateLayer
  } = useTheme(props, emit)

  const { LayerType, SubLayerType, RendererType } = zondy.enum

  const state = reactive({
    selectedLayerId: '',
    // 图层类型列表
    layerTypes: [LayerType.IGSMapImage, LayerType.IGSFeature, LayerType.GeoJSON],
    // 子图层类型列表
    sublayerTypes: [SubLayerType.IGSMapImageSub],
    // 图层标题对
    styleLayerTitlePair: { title: '', tip: '' },
    // 当前专题图类型
    activeThemeType: '',
    // 专题图类型
    themeTypes: {
      [LayerGeometryType.point]: [
        {
          type: RendererType.simple,
          name: '统一',
          img: pointSimpleImg,
          desc: simpleThemeTip
        },
        {
          type: RendererType.uniqueValue,
          name: '单值',
          img: pointUniqueImg,
          desc: uniqueThemeTip
        },
        {
          type: RendererType.classBreak,
          name: '分段',
          img: pointRangeImg,
          desc: rangeThemeTip
        },
        {
          type: RendererType.rank,
          name: '等级符号',
          img: pointGraduatedSymbolImg,
          desc: graduatedSymbolThemeTip
        }
      ],
      [LayerGeometryType.line]: [
        {
          type: RendererType.simple,
          name: '统一',
          img: lineSimpleImg,
          desc: simpleThemeTip
        },
        {
          type: RendererType.uniqueValue,
          name: '单值',
          img: lineUniqueImg,
          desc: uniqueThemeTip
        },
        {
          type: RendererType.classBreak,
          name: '分段',
          img: lineRangeImg,
          desc: rangeThemeTip
        }
      ],
      [LayerGeometryType.polygon]: [
        {
          type: RendererType.simple,
          name: '统一',
          img: polygonSimpleImg,
          desc: simpleThemeTip
        },
        {
          type: RendererType.uniqueValue,
          name: '单值',
          img: polygonUniqueImg,
          desc: uniqueThemeTip
        },
        {
          type: RendererType.classBreak,
          name: '分段',
          img: polygonRangeImg,
          desc: rangeThemeTip
        }
      ]
    },
    // 是否是客户端渲染类型的图层
    isClientRendering: false
  })

  // 样式图层
  const styleLayer = shallowRef(props.layer)

  // 是否显示图层选择器
  const showLayerSelect = computed(() => {
    if (props.layer) {
      return false
    }

    if (props.layerId && props.layerId !== '') {
      return false
    }

    return true
  })

  const validThemeTypes = computed(() => {
    if (geometryType.value === LayerGeometryType.null) {
      return []
    }

    return state.themeTypes[geometryType.value].filter(themeType => {
      return supportedThemeTypes.value.includes(themeType.type)
    })
  })

  /**
   * 符号渲染模式
   */
  const symbolRenderMode = computed(() => {
    if (!styleLayer.value) {
      return SymbolRenderModeEnum.Client
    } else if (styleLayer.value.type === SubLayerType.IGSMapImageSub) {
      return SymbolRenderModeEnum.Server
    } else {
      return SymbolRenderModeEnum.Client
    }
  })

  // 监听layerId、sublayerId的变化
  watch([() => props.layerId, () => props.sublayerId], () => {
    _init()
  })

  // 监听props.layer属性发生变化
  watch(
    () => props.layer,
    () => {
      styleLayer.value = props.layer
      _init()
    }
  )

  // 组件加载完毕事件
  onMounted(() => {
    _init()
  })

  /**e
   * 图层选择改变
   */
  function handleLayerSelectChange() {
    styleLayer.value = layerSelectRef.value.getSelectLayers()[0]
    _init()
  }

  /**
   * 专题图点击
   */
  function handleThemeClick(themeType, _event) {
    state.activeThemeType = themeType
  }

  /**
   * 删除专题图
   */
  function handleDeleteTheme() {
    state.activeThemeType = ''
    styleLayer.value.renderer = null
  }

  /**
   * 根据传入的layerId、sublayerId和layer来构造组件的必要参数，组件加载完毕或者layerId等发生变化都会触发该方法
   */
  function _init() {
    findLoadedLayerAsync({
      layer: styleLayer.value,
      layerId: props.layerId,
      sublayerId: props.sublayerId,
      view: viewState.view,
      zondy,
      map,
      callback: layer => {
        styleLayer.value = layer
        state.isClientRendering = _isClientRendering(styleLayer.value)

        _initState()
      }
    })
  }

  /**
   * 初始化状态
   */
  function _initState() {
    // 更新图层
    updateLayer(styleLayer.value)

    /*
     * fix(30635):【图层管理】图层样式，点图层，等级符号专题图，整个面板功能都没有生效，需要排查原因
     * 修改说明: 根据符号渲染模式更新ThemeTypes属性
     * 版权所有: 武汉中地数码科技有限公司
     * 修改人: 杨琨 2025-12-29
     */
    _updateThemeTypesByRenderMode(symbolRenderMode.value)

    // 初始化图层标题对
    _initLayerTitlePair()

    // 设置激活的专题图类型
    state.activeThemeType = ''

    if (styleLayer.value && styleLayer.value.renderer) {
      state.activeThemeType = styleLayer.value.renderer.type
    }
  }

  // 图层标题对
  function _initLayerTitlePair() {
    if (styleLayer.value) {
      if (isSublayer(styleLayer, zondy)) {
        state.styleLayerTitlePair = {
          title: styleLayer.value.title,
          tip: `${styleLayer.value.layer.title}/${styleLayer.value.title}`
        }
      } else {
        state.styleLayerTitlePair = {
          title: styleLayer.value.title,
          tip: styleLayer.value.title
        }
      }
    }
  }

  /**
   * 判断是否是客户端渲染类型的图层
   * @private
   * @param {Object} layer 图层对象
   * @returns {Boolean} 是否是客户端渲染类型的图层
   */
  function _isClientRendering(layer) {
    if (layer) {
      return (layer.type === LayerType.IGSFeature && layer.renderMode !== 'server') || layer.type === LayerType.GeoJSON
    } else {
      return false
    }
  }

  /**
   * 根据符号渲染模式更新ThemeTypes属性
   * @private
   * @param {SymbolRenderModeEnum} renderMode 符号渲染模式
   * @returns {Object} 更新后的ThemeTypes属性
   */
  function _updateThemeTypesByRenderMode(renderMode) {
    switch (renderMode) {
      case SymbolRenderModeEnum.Client:
      default:
        state.themeTypes[LayerGeometryType.point] = [
          {
            type: RendererType.simple,
            name: '统一',
            img: pointSimpleImg,
            desc: simpleThemeTip
          },
          {
            type: RendererType.uniqueValue,
            name: '单值',
            img: pointUniqueImg,
            desc: uniqueThemeTip
          },
          {
            type: RendererType.classBreak,
            name: '分段',
            img: pointRangeImg,
            desc: rangeThemeTip
          },
          {
            type: RendererType.rank,
            name: '等级符号',
            img: pointGraduatedSymbolImg,
            desc: graduatedSymbolThemeTip
          }
        ]
        break
      case SymbolRenderModeEnum.Server:
        state.themeTypes[LayerGeometryType.point] = [
          {
            type: RendererType.simple,
            name: '统一',
            img: pointSimpleImg,
            desc: simpleThemeTip
          },
          {
            type: RendererType.uniqueValue,
            name: '单值',
            img: pointUniqueImg,
            desc: uniqueThemeTip
          },
          {
            type: RendererType.classBreak,
            name: '分段',
            img: pointRangeImg,
            desc: rangeThemeTip
          }
        ]
        break
    }
  }

  return {
    ...toRefs(state),
    styleLayer,
    fields,
    // 下面是计算属性
    isSimpleTheme,
    isUniqueTheme,
    isRangeTheme,
    isGraduatedSymbolTheme,
    showLayerSelect,
    validThemeTypes,
    symbolRenderMode,
    // 下面是方法
    handleLayerSelectChange,
    handleThemeClick,
    handleDeleteTheme
  }
}
