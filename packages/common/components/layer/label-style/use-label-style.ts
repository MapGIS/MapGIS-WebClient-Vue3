import { reactive, toRefs, computed, watch, onMounted } from 'vue'
import type { SetupContext } from 'vue'
import type { LabelStyleProps, LabelStyleEmits } from './types'
import { useView } from '@mapgis/webclient-vue3-common-hooks'
import type { LayerService } from '@mapgis/webclient-vue3-common-utils'
import {
  findLoadedLayerAsync,
  isSublayer,
  createLayerService,
  LayerGeometryType
} from '@mapgis/webclient-vue3-common-utils'

const labelFieldExpressionPrefix = '$feature.'

export const useLabelStyle = (props: LabelStyleProps, emit: SetupContext<LabelStyleEmits>['emit'], layerSelectRef) => {
  const { zondy, map, viewState } = useView()

  const { LayerType, SubLayerType } = zondy.enum

  const state = reactive({
    selectedLayerId: '',
    // 图层类型列表
    layerTypes: [LayerType.IGSFeature, LayerType.GeoJSON],
    // 子图层类型列表
    sublayerTypes: [SubLayerType.IGSSceneSubLabel],
    // 图层标题对
    styleLayerTitlePair: { title: '', tip: '' },
    // 是否开启动态注记
    labelsVisible: false,
    // 注记信息
    labelingInfo: null,
    // 标注字段
    labelField: '',
    // 图层几何类型
    geometryType: LayerGeometryType.null,
    // 字段列表
    fields: []
  })

  // 样式图层
  let styleLayer = props.layer
  // 图层服务对象
  let layerService: LayerService

  // 点注记放置位置
  const pointLabelPlacements = [
    {
      value: 'above-left',
      key: '顶部偏左'
    },
    {
      value: 'above-center',
      key: '顶部中间'
    },
    {
      value: 'above-right',
      key: '顶部偏右'
    },
    {
      value: 'center-left',
      key: '中间偏左'
    },
    {
      value: 'center-center',
      key: '正中心'
    },
    {
      value: 'center-right',
      key: '中间偏右'
    },
    {
      value: 'below-left',
      key: '底部偏左'
    },
    {
      value: 'below-center',
      key: '底部中间'
    },
    {
      value: 'below-right',
      key: '底部偏右'
    }
  ]

  // 线注记放置位置
  const lineLabelPlacements = [
    {
      value: 'on-line',
      key: '压线'
    },
    {
      value: 'above-line',
      key: '线上'
    },
    {
      value: 'under-line',
      key: '线下'
    }
  ]

  // 区注记放置位置
  const polygonLabelPlacements = [
    {
      value: 'parallel',
      key: '平行'
    },
    {
      value: 'outside',
      key: '区外'
    },
    {
      value: 'bottom',
      key: '底部'
    },
    {
      value: 'skeleton',
      key: '骨架线'
    }
  ]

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

  /**
   * 符号样式组件外层组件
   */
  const wrapperComponent = computed(() => (props.hasFormWrapper ? 'mapgis-ui-setting-form' : 'div'))

  /**
   * 是否可配置动态注记显示显示
   */
  const isVisibleConfigurable = computed(() => {
    if (styleLayer) {
      return styleLayer.type !== SubLayerType.IGSSceneSubLabel
    }

    return false
  })

  /**
   * 是否可配置注记位置
   */
  const islabelPlacementConfigurable = computed(() => {
    if (styleLayer) {
      return styleLayer.type !== SubLayerType.IGSSceneSubLabel
    }

    return false
  })

  /**
   * 是否可配置字段
   */
  const isFieldConfigurable = computed(() => {
    if (styleLayer) {
      return styleLayer.type !== SubLayerType.IGSSceneSubLabel
    }

    return false
  })

  /**
   * 是否是点几何类型数据
   */
  const isPointGeometryType = computed(() => {
    return state.geometryType === LayerGeometryType.point
  })

  /**
   * 是否是线几何类型数据
   */
  const isLineGeometryType = computed(() => {
    return state.geometryType === LayerGeometryType.line
  })

  /**
   * 是否是区几何类型数据
   */
  const isPolygonGeometryType = computed(() => {
    return state.geometryType === LayerGeometryType.polygon
  })

  /**
   * 注记放置位置
   */
  const labelPlacements = computed(() => {
    switch (state.geometryType) {
      case LayerGeometryType.point:
        return pointLabelPlacements
      case LayerGeometryType.line:
        return lineLabelPlacements
      case LayerGeometryType.polygon:
        return polygonLabelPlacements
    }

    return []
  })

  // 监听layerId、sublayerId的变化
  watch([() => props.layerId, () => props.sublayerId], () => {
    _init()
  })

  // 监听props.layer属性发生变化
  watch(
    () => props.layer,
    () => {
      styleLayer = props.layer
      _init()
    }
  )

  // 组件加载完毕事件
  onMounted(() => {
    _init()
  })

  /**
   * 更新图层注记信息
   */
  function updateLayerLabelingInfo() {
    if (styleLayer) {
      const labelingInfos = []

      labelingInfos.push(zondy.layer.LabelClass.fromJSON(state.labelingInfo))

      // 设置到图层上
      styleLayer.labelingInfo = labelingInfos

      emit('change', { labelsVisible: styleLayer.labelsVisible, labelingInfo: styleLayer.labelingInfo })
    }
  }

  /**e
   * 图层选择改变
   */
  function handleLayerSelectChange() {
    styleLayer = layerSelectRef.value.getSelectLayers()[0]
    _init()
  }

  /**
   * 动态注记开启改变
   * @param checked 是否开启动态注记
   */
  function handleVisibleChange(checked) {
    styleLayer.labelsVisible = checked

    updateLayerLabelingInfo()
  }

  /**
   * 字段选择改变
   * @param field 字段
   */
  function handleFieldChange(field) {
    state.labelingInfo.labelExpression = `${labelFieldExpressionPrefix}${field}`

    updateLayerLabelingInfo()
  }

  /**
   * 符号参数发生变化后执行的回调函数
   * @param payload
   */
  function handleSymbolChange(payload) {
    if (state.labelingInfo) {
      state.labelingInfo.symbol = payload.symbolJSON

      // 更新LabelingInfo到图层中
      updateLayerLabelingInfo()
    }
  }

  /**
   * 根据传入的layerId、sublayerId和layer来构造组件的必要参数，组件加载完毕或者layerId等发生变化都会触发该方法
   */
  function _init() {
    findLoadedLayerAsync({
      layer: styleLayer,
      layerId: props.layerId,
      sublayerId: props.sublayerId,
      view: viewState.view,
      zondy,
      map,
      callback: layer => {
        styleLayer = layer

        if (styleLayer) {
          _initState()
        }
      }
    })
  }

  async function _initState() {
    // 初始化图层标题对
    _initLayerTitlePair()

    // 初始化注记参数JSON对象
    _initLabelingInfo()

    // 获取图层的几何类型和字段列表，是否开启了动态注记
    if (styleLayer.type === SubLayerType.IGSSceneSubLabel) {
      // 对于SubLayerType.IGSSceneSubLabel不用获取字段列表，因为它本身就是注记图层，不需要再指定字段
      state.geometryType = LayerGeometryType.point
      state.fields = []
      // 也不需要再开启是否显示动态注记
      state.labelsVisible = false
    } else {
      layerService = createLayerService(styleLayer)
      state.geometryType = await layerService.getGeometryType()
      state.fields = await layerService.getFields()
      state.labelsVisible = styleLayer.labelsVisible
    }
  }

  /**
   * 通过图层对象构造注记参数JSON对象
   */
  function _initLabelingInfo() {
    if (styleLayer.labelingInfo && styleLayer.labelingInfo instanceof Array) {
      if (styleLayer.labelingInfo.length === 0) {
        state.labelingInfo = new zondy.layer.LabelClass().toJSON()
        // 修改默认字体大小为14
        state.labelingInfo.symbol.font.size = 14
      } else {
        state.labelingInfo = styleLayer.labelingInfo[0].toJSON()
      }
    } else {
      state.labelingInfo = new zondy.layer.LabelClass().toJSON()
      // 修改默认字体大小为14
      state.labelingInfo.symbol.font.size = 14
    }

    if (!state.labelingInfo.elevationInfo) {
      // 确保对象类型的属性一定存在
      state.labelingInfo.elevationInfo = zondy.ElevationInfo.fromJSON().toJSON()
    }

    // 获取标注的字段，解析视觉变量
    if (state.labelingInfo.labelExpression) {
      // 获取'$feature.'之后的内容，即字段名，判断是否是'$feature.'开头，如果是，则获取之后的内容赋值给labelField
      if (state.labelingInfo.labelExpression.startsWith(labelFieldExpressionPrefix)) {
        state.labelField = state.labelingInfo.labelExpression.substring(labelFieldExpressionPrefix.length)
      } else {
        state.labelField = ''
      }
    } else {
      state.labelField = ''
    }
  }

  // 图层标题对
  function _initLayerTitlePair() {
    if (styleLayer) {
      if (isSublayer(styleLayer, zondy)) {
        state.styleLayerTitlePair = {
          title: styleLayer.title,
          tip: `${styleLayer.layer.title}/${styleLayer.title}`
        }
      } else {
        state.styleLayerTitlePair = {
          title: styleLayer.title,
          tip: styleLayer.title
        }
      }
    }
  }

  return {
    ...toRefs(state),
    // 下面是计算属性
    showLayerSelect,
    wrapperComponent,
    isVisibleConfigurable,
    isFieldConfigurable,
    islabelPlacementConfigurable,
    isPointGeometryType,
    isLineGeometryType,
    isPolygonGeometryType,
    labelPlacements,
    // 下面是方法
    updateLayerLabelingInfo,
    handleLayerSelectChange,
    handleVisibleChange,
    handleFieldChange,
    handleSymbolChange
  }
}
