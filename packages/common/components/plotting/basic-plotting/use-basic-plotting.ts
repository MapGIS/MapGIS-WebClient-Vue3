import { onMounted, reactive, toRefs, watch, computed } from 'vue'
import type { SetupContext } from 'vue'
import { uuid, emptyImage } from '@mapgis/webclient-vue3-ui-utils'
import type { BasicPlottingProps, BasicPlottingEmits } from './types'
import { FeatureEnum, featureMap, symbolDefaultMap } from './types'

import { useView, useSketchEditor, useLayers } from '@mapgis/webclient-vue3-common-hooks'
import { zondy, GraphicsLayer } from '@mapgis/webclient-common'

export const useBasicPlotting = (
  props: BasicPlottingProps,
  emit: SetupContext<BasicPlottingEmits>['emit'],
  newLayerNameInputRef
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'props' and 'emit' variable starts being actually used in the future, please remove them.
  void props
  void emit

  const { viewState } = useView()
  const { layerList, getLayerById, addLayer: addMapLayer, removeLayerById } = useLayers(viewState.view)
  const {
    addPoint,
    addPolyline,
    addPolygon,
    addCircle,
    addRectangle,
    addText,
    asyncDrawWrapper,
    stopDraw,
    setSketchStyle,
    getSketchStyle,
    setSketchLayer
  } = useSketchEditor(
    viewState.view,
    viewState.engine,
    { editable: true, sketchStyle: _createSketchStyle() },
    { selectFeature: _selectFeatureCallBack, completeFeature: _completeFeatureCallBack }
  )

  // 状态数据
  const state = reactive({
    graphicsLayerList: [],
    newLayerName: '',
    currentSelectedLayerId: '',
    // 编辑图层的ID
    editLayerId: undefined,
    // 编辑图层名称
    editLayerName: '',
    // 激活的绘制项
    activeId: '' as FeatureEnum,
    // 当前选中图层的要素列表
    currentSelectedLayerFeatureList: [],
    // 绘制配置项
    drawItems: props.drawItems || _getDefaultDrawItems(),
    // 是否是编辑模式
    isEdit: false,
    // 是否在选择符号
    showSelectSymbol: false,
    // 是否开启批量操作
    batchOperation: false,
    // 批量操作是否全部勾选
    allSelect: false,
    currentSelectedFeatures: [],
    // 当前要编辑的要素
    currentFeature: null,
    // 当前激活的绘制类型对应的symbol
    currentSketchSymbol: null,
    // 存储icon显隐状态
    iconHiddenState: {}
  })

  const { LayerType } = zondy.enum

  const basicPlottingTitle = '标绘图层'

  const selectSvg =
    '<svg t="1750054990441" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2306" width="200" height="200"><path d="M548.8 965.6l-96.7-238c-0.6-0.7-2.2-1.7-4.8-2.2-3.1-0.6-6.2-0.1-8.3 1.2L255.1 950.5l1-896 647.1 602.9-276.5-1c-2.8 0.3-4.5 1.3-5.4 2v0.1l0.5 1.4 95.3 243-168.3 62.7z m-104-304.4c4.7 0 9.5 0.4 14.2 1.3 22.5 4.2 40.9 17.6 50.5 36.8l0.6 1.1L584.8 884l49.1-18.3-71.1-181.3c-8.8-18.6-7.9-39.4 2.5-57.4 11.7-20.3 33.6-33.2 58.5-34.6l0.9-0.1h0.9l114.3 0.4-420-391.2-0.6 570 73.9-89.9 1.7-1.6c13.4-12.2 31.4-18.8 49.9-18.8z" p-id="2307"></path></svg>'

  // 分页对象
  const pagination = {
    onChange: (page: number) => {
      pagination.current = page
      _resetAllOperations()
    },
    showTotal: total => `共${total}条`,
    onShowSizeChange: (current, pageSize) => {
      pagination.current = current
      pagination.pageSize = pageSize
      _resetAllOperations()
    },
    buildOptionText: currentPageSize => {
      return `${currentPageSize.value}`
    },
    showSizeChanger: true,
    size: 'small',
    current: 1,
    pageSize: 10,
    hideOnSinglePage: false,
    showLessItems: true
  }

  const isFeatureSelected = computed(() => {
    return function (projector) {
      return state.currentSelectedFeatures.find(item => item.id === projector.id) !== undefined
    }
  })

  const isSelectedFeatureValid = computed(() => {
    return state.currentSelectedFeatures.length > 0
  })

  watch(() => layerList.value, _getPlottingLayers)

  watch(() => state.currentSelectedLayerId, _setCurrentLayer)

  watch(() => state.activeId, _setCurrentSketchSymbol)

  onMounted(() => {
    state.activeId = FeatureEnum.Point
  })

  /**
   * 点击绘制
   * @param drawItem 当前选中的绘制项
   */
  async function handleDrawClick(drawItem) {
    // 设置当前激活的绘制类型
    state.activeId = drawItem.id
    drawItem.action()
  }

  /**
   * 鼠标点击选中要素
   */
  function handleSelectFeature() {
    // 只需要停止连续绘制就能恢复可以鼠标点击选中状态
    stopDraw()
  }

  /**
   * 删除单个要素
   */
  function deleteFeature(feature) {
    const currentLayer = getLayerById(state.currentSelectedLayerId)
    currentLayer.remove(feature)
  }

  /**
   * 编辑单个要素
   */
  function editFeature(feature) {
    state.currentFeature = feature
    state.isEdit = true
  }

  /**
   * 打开编辑页面
   */
  function openEditPage() {
    state.isEdit = true
  }

  /**
   *  切换是否展示选择符号样式组件
   */
  function toggleSelectSymbolShow(isShow: boolean) {
    state.showSelectSymbol = isShow
  }

  /**
   * 从编辑页面返回到列表页面
   */
  function goBack() {
    state.currentFeature = null
    state.isEdit = false
  }

  /**
   * 改变要素名称
   */
  function changeFeatureName(featureName: string) {
    state.currentFeature.attributes.featureName = featureName
  }

  /**
   * 改变符号样式后的处理函数
   */
  function handleSymbolChange({ symbol, featureType }: { symbol: any; featureType?: FeatureEnum }) {
    if (featureType) {
      state.currentFeature.symbol = symbol
    } else {
      _setSketchEditStyle({ featureType: state.activeId, symbol })
      _setCurrentSketchSymbol()
    }
  }

  /**
   * 切换符号样式后的处理函数
   */
  function handleSelectSymbol(style: string) {
    const symbol = state.currentSketchSymbol
    symbol.style = style
    _setSketchEditStyle({ featureType: state.activeId, symbol })
  }

  /**
   * 删除多个要素
   */
  function deleteManyFeature() {
    const currentLayer = getLayerById(state.currentSelectedLayerId)
    state.currentSelectedFeatures.forEach(feature => currentLayer.remove(feature))
  }

  /**
   * 隐藏选中要素
   */
  function hiddenFeatures() {
    state.currentSelectedFeatures.forEach(feature => {
      feature.visible = false
    })
  }

  /**
   * 显示选中要素
   */
  function showFeatures() {
    state.currentSelectedFeatures.forEach(feature => {
      feature.visible = true
    })
  }

  /**
   * 是否批量操作变化
   */
  function handleBatchOperationChange() {
    _resetAllOperations()
  }

  /**
   * 重置所有操作
   */
  function _resetAllOperations() {
    state.allSelect = false
    state.currentSelectedFeatures = []
  }

  /**
   * 创建草图编辑器样式
   */
  function _createSketchStyle(symbolStyle?: { featureType: FeatureEnum; symbol: any }) {
    let skechStyle

    if (symbolStyle) {
      const { featureType, symbol } = symbolStyle
      skechStyle = getSketchStyle()
      skechStyle[symbolDefaultMap[featureType].sketchType] = symbol
    } else {
      skechStyle = props.drawStyle
    }

    return skechStyle
  }

  /**
   * 全选
   *
   * @param event 事件
   */
  function handleAllSelectChange(event) {
    // 防止出现删除最后一页后，页码不自动更新的情况，需要手动计算current的数据是否还有效
    // 如果当前页没有数据，则回退到前一页
    if (
      state.currentSelectedLayerFeatureList.length !== 0 &&
      (pagination.current - 1) * pagination.pageSize >= state.currentSelectedLayerFeatureList.length
    ) {
      pagination.current -= 1
    }

    if (event.target.checked) {
      // 全部选择
      state.currentSelectedFeatures = []
      state.currentSelectedFeatures.push(
        ...state.currentSelectedLayerFeatureList.slice(
          (pagination.current - 1) * pagination.pageSize,
          pagination.current * pagination.pageSize
        )
      )
    } else {
      // 全部取消选择
      state.currentSelectedFeatures = []
    }
  }

  /**
   * 要素选择变化
   *
   * @param projector 要素
   * @param event 事件
   */
  function handleFeatureSelectChange(projector, event) {
    const findIndex = state.currentSelectedFeatures.findIndex(item => item.id === projector.id)

    if (event.target.checked) {
      // 选择，则添加到选择列表中
      if (findIndex === -1) {
        state.currentSelectedFeatures.push(projector)
      }
    } else {
      // 不选择，则从选择列表中移除
      if (findIndex !== -1) {
        state.currentSelectedFeatures.splice(findIndex, 1)
      }
    }
  }

  /**
   * 设置草图编辑绘制样式
   */
  function _setSketchEditStyle(symbolStyle?: { featureType: FeatureEnum; symbol: any }) {
    setSketchStyle(_createSketchStyle(symbolStyle))
  }

  /**
   * 切换当前layer后设置草图编辑器的layer
   */
  function _setCurrentLayer() {
    const currentLayer = getLayerById(state.currentSelectedLayerId)
    if (!currentLayer) {
      return
    }

    setSketchLayer(currentLayer)

    state.currentSelectedLayerFeatureList = currentLayer.graphics.items
  }

  /**
   * 获取要素icon和类型的映射
   */
  function getFeatureInfoMap(feature) {
    let icon: string
    let type: string

    icon = featureMap[feature.geometry.type].icon
    type = featureMap[feature.geometry.type].type

    if (feature.geometry.type === FeatureEnum.Point && feature.symbol.type === FeatureEnum.Text) {
      icon = featureMap[feature.symbol.type].icon
      type = featureMap[feature.symbol.type].type
    }

    if (feature.attributes?.featureName) {
      type = feature.attributes.featureName
    }

    return {
      icon,
      type
    }
  }

  /**
   * 获取标绘图层列表
   */
  function _getPlottingLayers() {
    state.graphicsLayerList = layerList.value.filter(
      layer => layer.type === LayerType.graphics && layer.id.startsWith(basicPlottingTitle)
    )
  }

  /**
   * 根据ID编辑图层，这里只编辑图层名称
   *
   * @param id 图层ID
   */
  function editLayer(id) {
    // 设置当前编辑图层的ID，便于UI展示
    state.editLayerId = id

    // 设置当前编辑图层的名称，便于UI展示
    const findLayer = state.graphicsLayerList.find(layer => layer.id === id)
    state.editLayerName = findLayer.title
  }

  /**
   * 根据ID删除图层
   *
   * @param id 图层ID
   */
  function deleteLayer(id) {
    removeLayerById(id)
    // 如果删除的正好是选择的图层，那么需要选择重置为undefined
    if (state.currentSelectedLayerId === id) {
      state.currentSelectedLayerId = undefined
    }
  }

  /**
   * 添加图层
   *
   * @param e 事件对象
   */
  function addLayer(e) {
    // 阻止默认事件
    e.preventDefault()

    // 默认的图层对象
    const layer = {
      id: `${basicPlottingTitle}${uuid()}`,
      title: state.newLayerName || `${basicPlottingTitle}${state.graphicsLayerList.length + 1}`
    }

    const graphicsLayer = new GraphicsLayer(layer)
    // 在map上新增图层
    addMapLayer(graphicsLayer)
    // 添加完毕后重置新增图层的名称，并确保其获取焦点，可以连续输入
    state.newLayerName = ''
    setTimeout(() => {
      // 默认选择新添加的图层
      state.currentSelectedLayerId = layer.id
      newLayerNameInputRef.value?.focus()
    }, 0)
  }

  /**
   * 确定编辑图层
   *
   * @param e 事件对象
   */
  function handleEditLayerOk(e) {
    // 阻止事件冒泡
    e.stopPropagation()

    // 拿到当前编辑图层的ID和名称
    const { editLayerName, editLayerId } = state

    // layerEditName的值为空时不关闭编辑界面
    if (editLayerName !== undefined && editLayerName.trim().length > 0) {
      const findLayer = state.graphicsLayerList.find(layer => layer.id === editLayerId)
      const originLayer = getLayerById(editLayerId)
      // 设置编辑图层的名称
      findLayer.title = editLayerName
      // 同步修改地图图层名称
      originLayer.title = editLayerName
      // 重置编辑图层信息
      state.editLayerId = undefined
      state.editLayerName = undefined
    }
  }

  /**
   * 切换layer的显隐
   */
  function toggleLayerHidden(id: string) {
    const layer = getLayerById(id)
    state.iconHiddenState[id] = !state.iconHiddenState[id]

    if (state.iconHiddenState[id]) {
      layer.visible = false
    } else {
      layer.visible = true
    }
  }

  /**
   * 取消编辑图层
   *
   * @param e 事件对象
   */
  function handleEditLayerCancel(e) {
    // 阻止事件冒泡
    e.stopPropagation()

    // 重置编辑图层信息
    state.editLayerId = undefined
    state.editLayerName = undefined
  }

  /**
   * 开始绘制
   * @param draw 绘制对象
   */
  async function _startQueryDrawing(draw) {
    // 激活绘制工具进行绘制
    if (!state.currentSelectedLayerId) {
      return
    }
    await asyncDrawWrapper(draw)
    _startQueryDrawing(draw)
  }

  /**
   * 选中要素后的回调函数
   */
  function _selectFeatureCallBack(feature) {
    state.currentFeature = feature
    state.isEdit = true
  }

  /**
   * 完成编辑状态后的回调函数
   */
  function _completeFeatureCallBack() {
    state.currentFeature = null
    state.isEdit = false
  }

  /**
   * 设置当前草图编辑器的symbol
   */
  function _setCurrentSketchSymbol() {
    const skechStyle = getSketchStyle()
    state.currentSketchSymbol = skechStyle[symbolDefaultMap[state.activeId].sketchType]
  }

  /**
   * 获取默认绘制配置项
   */
  function _getDefaultDrawItems() {
    const defaultDrawItems = [
      {
        // 查询类型id
        id: FeatureEnum.Point,
        // 类型标签，显示在要素查询面板中，鼠标放到图标上显示的提示信息
        label: '点',
        // 图标，显示在要素查询面板中的图标
        icon: featureMap[FeatureEnum.Point].icon,
        action: () => {
          _startQueryDrawing(addPoint)
        }
      },
      {
        id: FeatureEnum.Line,
        label: '线',
        icon: featureMap[FeatureEnum.Line].icon,
        action: () => {
          _startQueryDrawing(addPolyline)
        }
      },
      {
        id: FeatureEnum.Circle,
        label: '圆',
        icon: featureMap[FeatureEnum.Circle].icon,
        action: () => {
          _startQueryDrawing(addCircle)
        }
      },
      {
        id: FeatureEnum.Rectangle,
        label: '矩形',
        icon: featureMap[FeatureEnum.Rectangle].icon,
        action: () => {
          _startQueryDrawing(addRectangle)
        }
      },
      {
        id: FeatureEnum.Polygon,
        label: '多边形',
        icon: featureMap[FeatureEnum.Polygon].icon,
        action: () => {
          _startQueryDrawing(addPolygon)
        }
      },
      {
        id: FeatureEnum.Text,
        label: '文字',
        icon: featureMap[FeatureEnum.Text].icon,
        action: () => {
          _startQueryDrawing(addText)
        }
      }
    ]
    return defaultDrawItems
  }

  return {
    ...toRefs(state),
    isFeatureSelected,
    isSelectedFeatureValid,
    pagination,
    selectSvg,
    emptyImage,
    addLayer,
    deleteLayer,
    editLayer,
    handleEditLayerOk,
    handleEditLayerCancel,
    handleDrawClick,
    handleSelectFeature,
    handleBatchOperationChange,
    handleFeatureSelectChange,
    handleAllSelectChange,
    hiddenFeatures,
    showFeatures,
    deleteFeature,
    editFeature,
    openEditPage,
    toggleSelectSymbolShow,
    goBack,
    changeFeatureName,
    handleSymbolChange,
    handleSelectSymbol,
    deleteManyFeature,
    getFeatureInfoMap,
    toggleLayerHidden
  }
}
