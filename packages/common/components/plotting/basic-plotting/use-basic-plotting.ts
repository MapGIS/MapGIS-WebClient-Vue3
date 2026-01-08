import { reactive, toRefs, computed, onMounted, onUnmounted, watch, onDeactivated } from 'vue'
import type { SetupContext } from 'vue'
import {
  type BasicPlottingProps,
  type BasicPlottingEmits,
  defaultPlottingSymbolStyle,
  defaultPlottingDrawStyle
} from './types'
import { useView, useSketchEditor, useLayers } from '@mapgis/webclient-vue3-common-hooks'
import { uuid, emptyImage } from '@mapgis/webclient-vue3-ui-utils'
import { GraphicsLayer, SketchStyle, LayerEventType, Extent } from '@mapgis/webclient-common'

const basicPlottingTitle = '标绘图层'

export const useBasicPlotting = (
  props: BasicPlottingProps,
  emit: SetupContext<BasicPlottingEmits>['emit'],
  newLayerNameInputRef
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { viewState, zondy } = useView()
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
    setSketchLayer,
    setSnapOption,
    selectFeatureById
  } = useSketchEditor(
    viewState,
    { editable: true },
    {
      selectFeature: _selectGraphicCallBack,
      completeFeature: _completeGraphicCallBack
    }
  )

  const { LayerType, SymbolType, GeometryType } = zondy.enum

  // 状态数据
  const state = reactive({
    // 标绘功能项列表
    plottingItems: props.plottingItems,
    // 符号样式
    symbolStyle: props.symbolStyle,
    // 绘制样式
    drawStyle: props.drawStyle,
    // 标绘图形图层列表
    graphicsLayerList: [],
    // 默认选择的图层ID
    currentSelectedLayerId: '',
    // 当前选中图层的图形列表
    currentSelectedLayerGraphicList: [],
    // 当前模式：List、Edit、Add
    mode: '',
    // 添加图层的名称
    newLayerName: '',
    // 编辑图层的ID
    editLayerId: undefined,
    // 编辑图层名称
    editLayerName: '',
    // 激活的标绘项
    activeId: '',
    // 是否开启批量操作
    batchOperation: false,
    // 当前图形图层内选择的图形列表
    currentSelectedGraphics: [],
    // 当前图形对象
    currentGraphicObject: null,
    // 批量操作是否全部勾选
    allSelect: false,
    // 自动拾取的图形ID
    autoSelectGraphicId: ''
  })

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

  const selectSvg =
    '<svg t="1750054990441" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2306" width="200" height="200"><path d="M548.8 965.6l-96.7-238c-0.6-0.7-2.2-1.7-4.8-2.2-3.1-0.6-6.2-0.1-8.3 1.2L255.1 950.5l1-896 647.1 602.9-276.5-1c-2.8 0.3-4.5 1.3-5.4 2v0.1l0.5 1.4 95.3 243-168.3 62.7z m-104-304.4c4.7 0 9.5 0.4 14.2 1.3 22.5 4.2 40.9 17.6 50.5 36.8l0.6 1.1L584.8 884l49.1-18.3-71.1-181.3c-8.8-18.6-7.9-39.4 2.5-57.4 11.7-20.3 33.6-33.2 58.5-34.6l0.9-0.1h0.9l114.3 0.4-420-391.2-0.6 570 73.9-89.9 1.7-1.6c13.4-12.2 31.4-18.8 49.9-18.8z" p-id="2307"></path></svg>'

  // 初始化默认的符号样式
  if (!state.symbolStyle || !Object.keys(state.symbolStyle).length) {
    state.symbolStyle = { ...defaultPlottingSymbolStyle }
  }

  // 初始化默认的绘制样式
  if (!state.drawStyle || !Object.keys(state.drawStyle).length) {
    state.drawStyle = { ...defaultPlottingDrawStyle }
  }

  const defaultPlottingItems = [
    {
      // 类型id
      id: 'point',
      // 类型标签，显示在标绘面板中，鼠标放到图标上显示的提示信息
      label: '点',
      // 图标，显示在标绘面板中的图标
      icon: '<svg class="icon" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" width="128" height="128"><defs><style/></defs><path d="M511.998 327.419c-101.94 0-184.576 82.642-184.576 184.577s82.642 184.582 184.576 184.582c101.946 0 184.581-82.647 184.581-184.582 0-101.942-82.635-184.577-184.581-184.577z"/></svg>',
      // 符号
      symbol: { ...state.symbolStyle.marker },
      // 符号类型
      symbolType: [SymbolType.simpleMarker, SymbolType.pictureMarker],
      // 几何类型
      geometryType: GeometryType.point,
      // 点击图标后触发的函数
      action: () => {
        _updateSketchStyle('vertexStyle')
        _startPlottingDrawing(addPoint)
      }
    },
    {
      id: 'polyline',
      label: '线',
      icon: '<svg class="icon" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" width="128" height="128"><defs><style/></defs><path d="M883.2 238.933c-53.333 0-98.133 44.8-98.133 98.134 0 19.2 6.4 36.266 14.933 51.2L680.533 507.733c-14.933-10.666-32-14.933-51.2-14.933-27.733 0-53.333 12.8-70.4 29.867l-87.466-51.2v-8.534c0-53.333-44.8-98.133-98.134-98.133s-96 44.8-96 98.133c0 14.934 4.267 27.734 8.534 40.534L192 608c-14.933-8.533-29.867-12.8-46.933-12.8-53.334 0-98.134 44.8-98.134 98.133s44.8 96 98.134 96 98.133-44.8 98.133-98.133c0-21.333-6.4-40.533-19.2-57.6l87.467-96c17.066 14.933 38.4 23.467 61.866 23.467 36.267 0 66.134-19.2 83.2-49.067l78.934 46.933c-4.267 10.667-6.4 19.2-6.4 29.867 0 53.333 44.8 98.133 98.133 98.133s98.133-44.8 98.133-98.133c0-19.2-6.4-36.267-14.933-51.2l119.467-119.467c14.933 10.667 32 14.934 51.2 14.934 53.333 0 98.133-44.8 98.133-98.134s-42.667-96-96-96z"/></svg>',
      symbol: { ...state.symbolStyle.line },
      symbolType: [SymbolType.simpleLine],
      geometryType: GeometryType.lineString,
      action: () => {
        _updateSketchStyle('lineStyle')
        _startPlottingDrawing(addPolyline)
      }
    },
    {
      id: 'circle',
      label: '圆',
      icon: '<svg class="icon" viewBox="0 0 1151 1024" xmlns="http://www.w3.org/2000/svg" width="143.875" height="128"><defs><style/></defs><path d="M511.977 1024a511.977 511.977 0 1 1 503.018-607.973h72.957v191.991h-72.957A512.17 512.17 0 0 1 511.977 1024zm511.978-543.976h-95.996v63.997h95.996v-63.997zM863.962 608.018v-63.997l-296.563.064a63.997 63.997 0 1 1 0-64.06h296.563v-63.998h85.692a447.98 447.98 0 1 0 0 191.991h-85.692z"/></svg>',
      symbol: { ...state.symbolStyle.fill },
      symbolType: [SymbolType.simpleFill, SymbolType.pictureFill],
      geometryType: GeometryType.circle,
      action: () => {
        _updateSketchStyle('fillStyle')
        _startPlottingDrawing(addCircle)
      }
    },
    {
      id: 'rectangle',
      label: '矩形',
      icon: '<svg class="icon" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" width="128" height="128"><defs><style/></defs><path d="M256 864a96 96 0 1 1-96-96V256a96 96 0 1 1 96-96h512a96 96 0 1 1 96 96v512a96 96 0 1 1-96 96H256zm-24.448-64h560.896a96.64 96.64 0 0 1 7.552-7.552V231.552a96.64 96.64 0 0 1-7.552-7.552H231.552a96.64 96.64 0 0 1-7.552 7.552v560.896c2.624 2.368 5.12 4.928 7.552 7.552z"/></svg>',
      symbol: { ...state.symbolStyle.fill },
      symbolType: [SymbolType.simpleFill, SymbolType.pictureFill],
      geometryType: GeometryType.extent,
      action: () => {
        _updateSketchStyle('fillStyle')
        _startPlottingDrawing(addRectangle)
      }
    },
    {
      id: 'polygon',
      label: '多边形',
      icon: '<svg class="icon" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" width="128" height="128"><defs><style/></defs><path d="M429.15 14.897c-45.775 0-82.85 37.076-82.85 82.85v2.61L136.562 232.38a83.223 83.223 0 0 0-38.815-10.357c-45.775 0-82.85 37.076-82.85 82.85 0 30.573 16.652 56.795 41.425 71.21v478.918c-24.773 14.416-41.426 40.597-41.426 71.21 0 45.775 37.076 82.85 82.85 82.85 30.573 0 56.795-16.653 71.21-41.425H689.3c14.416 24.772 40.597 41.425 71.21 41.425 45.775 0 82.85-37.075 82.85-82.85 0-16.487-4.556-32.353-12.966-45.32l101.036-203.19a83.058 83.058 0 0 0 10.357-164.417l-78.957-236.87c13.09-14.747 21.997-33.222 21.997-54.39 0-45.775-37.076-82.851-82.85-82.851-21.21 0-39.644 8.906-54.392 21.997L510.757 80.93a83.348 83.348 0 0 0-81.607-66.033zm54.39 144.989l236.87 77.672c6.338 33.347 32.726 59.694 66.032 66.032L865.4 539.175a82.436 82.436 0 0 0-21.997 55.675c0 17.15 5.344 33.348 14.25 46.604l-102.28 201.948a82.353 82.353 0 0 0-66.032 41.425H169a82.063 82.063 0 0 0-29.826-29.785V376.125c24.772-14.416 41.425-40.596 41.425-71.21v-2.61l209.736-132.022c11.6 6.131 24.731 10.357 38.816 10.357 20.878 0 39.768-7.913 54.39-20.713z"/></svg>',
      symbol: { ...state.symbolStyle.fill },
      symbolType: [SymbolType.simpleFill, SymbolType.pictureFill],
      geometryType: GeometryType.polygon,
      action: () => {
        _updateSketchStyle('fillStyle')
        _startPlottingDrawing(addPolygon)
      }
    },
    {
      id: 'text',
      label: '文本',
      icon: '<svg t="1749546458259" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="1497" xmlns:xlink="http://www.w3.org/1999/xlink" width="200" height="200"><path d="M853.333333 138.666667H170.666667c-17.066667 0-32 14.933333-32 32v128c0 17.066667 14.933333 32 32 32s32-14.933333 32-32V202.666667h277.333333v618.666666H384c-17.066667 0-32 14.933333-32 32s14.933333 32 32 32h256c17.066667 0 32-14.933333 32-32s-14.933333-32-32-32h-96v-618.666666h277.333333V298.666667c0 17.066667 14.933333 32 32 32s32-14.933333 32-32V170.666667c0-17.066667-14.933333-32-32-32z" fill="currentColor" p-id="1498"/></svg>',
      symbol: { ...state.symbolStyle.text },
      symbolType: [SymbolType.text, SymbolType.mapgisText],
      geometryType: GeometryType.point,
      action: () => {
        _updateSketchStyle('textStyle')
        _startPlottingDrawing(addText)
      }
    }
  ]

  // 初始化默认的标绘功能项
  if (!state.plottingItems || state.plottingItems.length === 0) {
    state.plottingItems = [...defaultPlottingItems]
  } else {
    // 如果存在传入的内置ID，则完整填充默认的标绘功能项
    state.plottingItems = state.plottingItems.map(item => {
      const defaultItem = defaultPlottingItems.find(defaultItem => defaultItem.id === item.id)
      return defaultItem ? { ...defaultItem, ...item } : item
    })
  }

  const parametersVisible = computed(() => {
    return state.mode === 'Edit'
  })

  const isSelectedGraphicValid = computed(() => {
    return state.currentSelectedGraphics.length > 0
  })

  const isGraphicSelected = computed(() => {
    return function (graphic) {
      return state.currentSelectedGraphics.find(item => item.id === graphic.id) !== undefined
    }
  })

  const graphicIcon = computed(() => {
    return graphic => {
      const graphicObject = _getGraphicObject(graphic)

      const findPlottingItem = state.plottingItems.find(item => {
        return item.geometryType === graphicObject.geometry.type && item.symbolType.includes(graphicObject.symbol.type)
      })

      return findPlottingItem ? findPlottingItem.icon : ''
    }
  })

  const graphicTypeDesc = computed(() => {
    return graphicObject => {
      const findPlottingItem = state.plottingItems.find(item => {
        return item.geometryType === graphicObject.geometry.type && item.symbolType.includes(graphicObject.symbol.type)
      })

      return findPlottingItem.label
    }
  })

  const activeSymbol = computed(() => {
    const { plottingItems } = state
    const findItem = plottingItems.find(item => item.id === state.activeId)

    return findItem ? findItem.symbol : null
  })

  watch(() => layerList.value, _getPlottingLayers)

  watch(() => state.currentSelectedLayerId, _updateCurrentLayer)

  onMounted(() => {
    _init()
  })

  onUnmounted(() => {
    clearState()
  })

  onDeactivated(() => {
    clearState()
  })

  /**
   * 获取当前选中的图层ID
   *
   * @returns 当前选中的图层ID
   */
  function getCurrentSelectedLayerId() {
    return state.currentSelectedLayerId
  }

  /**
   * 获取各标绘功能项的符号样式
   *
   * @returns 各符号样式
   */
  function getPlottingItemsSymbolStyle() {
    return state.plottingItems.map(item => {
      return {
        id: item.id,
        symbol: item.symbol instanceof zondy.symbol.Symbol ? (item.symbol as any).toJSON() : item.symbol
      }
    })
  }

  /**
   * 清除状态
   */
  function clearState() {
    // 重置当前标绘类型
    state.activeId = ''
    // 停止绘制
    stopDraw()
  }

  /**
   * 清除
   */
  function clear() {
    clearState()

    // 清除所有标绘图层
    const layerList = [...state.graphicsLayerList]

    layerList.forEach(layer => {
      deleteLayer(layer.id)
    })

    state.currentSelectedLayerId = ''
    state.currentSelectedLayerGraphicList = []
    state.mode = ''
  }

  /**
   * 显影图层
   * @param id 图层id
   */
  function showOrHideLayer(id) {
    const findLayer = state.graphicsLayerList.find(layer => layer.id === id)

    if (findLayer) {
      const originLayer = getLayerById(id)
      if (originLayer) {
        originLayer.visible = !findLayer.visible
        // 隐藏图层后需要停止绘制，从而让高亮框消失
        if (!originLayer.visible) {
          stopDraw()
        }
      }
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

    // 在map上新增图层
    const graphicsLayer = new GraphicsLayer(layer)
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
   * 根据ID编辑图层，这里只编辑图层名称
   *
   * @param id 图层ID
   */
  function editLayer(id) {
    // 设置当前编辑图层的ID，便于UI展示
    state.editLayerId = id

    // 设置当前编辑图层的名称，便于UI展示
    const findLayer = state.graphicsLayerList.find(layer => layer.id === id)
    state.editLayerName = findLayer.name
  }

  /**
   * 清除图层的全部标绘数据
   *
   * @param id 图层ID
   */
  function clearLayer(id) {
    const originLayer = getLayerById(id)

    if (originLayer) {
      originLayer.removeAll()
    }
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
   * 点击绘制
   * @param drawItem 当前选中的绘制项
   */
  function handlePlottingClick(drawItem) {
    // 设置当前激活的绘制类型
    state.activeId = drawItem.id
    drawItem.action()
  }

  /**
   * 鼠标点击选中图形
   */
  function handleSelectGraphicClick() {
    // 只需要停止连续绘制就能恢复可以鼠标点击选中状态
    clearState()
  }

  /**
   * 缩放至该标绘图层
   */
  function handleLayerZoomToClick() {
    const originLayer = getLayerById(state.currentSelectedLayerId)
    let extent = originLayer.extent

    // 如果范围为null，这里手动计算各个图形的范围外包之和
    if (!extent && originLayer.graphics.items.length > 0) {
      originLayer.graphics.items.map(graphicObject => {
        const geometry = graphicObject.geometry
        let compareExtent = geometry.extent

        if (geometry.type === GeometryType.extent) {
          compareExtent = geometry
        }

        if (!extent) {
          extent = new Extent({ ...compareExtent })
        }

        if (compareExtent.xmin < extent.xmin) {
          extent.xmin = compareExtent.xmin
        }
        if (compareExtent.xmax > extent.xmax) {
          extent.xmax = compareExtent.xmax
        }
        if (compareExtent.ymin < extent.ymin) {
          extent.ymin = compareExtent.ymin
        }
        if (compareExtent.ymax > extent.ymax) {
          extent.ymax = compareExtent.ymax
        }
      })
    }

    if (extent) {
      viewState.view.goTo({
        target: extent
      })
    }
  }

  /**
   * 自动选中图形
   *
   * @param graphic 图形
   */
  function handleGraphicAutoSelectClick(graphic) {
    clearState()
    selectFeatureById(graphic.id)
    state.mode = 'List'
    state.autoSelectGraphicId = graphic.id
  }

  /**
   * 设置可见性
   *
   * @param graphic 图形
   */
  function handleGraphicIconClick(graphic) {
    // 更新可见性
    _updateGraphicVisible(graphic, !graphic.visible)
  }

  /**
   * 设置图形
   *
   * @param graphic 图形
   */
  function handleGraphicSettingClick(graphic) {
    clearState()
    state.mode = 'Edit'
    state.currentGraphicObject = _getGraphicObject(graphic)
    selectFeatureById(graphic.id)
    state.autoSelectGraphicId = graphic.id
  }

  /**
   * 删除图形
   *
   * @param graphic 图形
   */
  function handleGraphicDeleteClick(graphic) {
    _deleteGraphic(graphic)
  }

  /**
   * 图形选择变化
   *
   * @param graphic 图形
   * @param event 事件
   */
  function handleGraphicSelectChange(graphic, event) {
    const findIndex = state.currentSelectedGraphics.findIndex(item => item.id === graphic.id)

    if (event.target.checked) {
      // 选择，则添加到选择列表中
      if (findIndex === -1) {
        state.currentSelectedGraphics.push(graphic)
      }
    } else {
      // 不选择，则从选择列表中移除
      if (findIndex !== -1) {
        state.currentSelectedGraphics.splice(findIndex, 1)
      }
    }
  }

  /**
   * 是否批量操作变化
   */
  function handleBatchOperationChange() {
    _resetAllOperations()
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
      state.currentSelectedLayerGraphicList.length !== 0 &&
      (pagination.current - 1) * pagination.pageSize >= state.currentSelectedLayerGraphicList.length
    ) {
      pagination.current -= 1
    }

    if (event.target.checked) {
      // 全部选择
      state.currentSelectedGraphics = []
      state.currentSelectedGraphics.push(
        ...state.currentSelectedLayerGraphicList.slice(
          (pagination.current - 1) * pagination.pageSize,
          pagination.current * pagination.pageSize
        )
      )
    } else {
      // 全部取消选择
      state.currentSelectedGraphics = []
    }
  }

  /**
   * 批量删除选择的图形
   */
  function handleBatchGraphicDeleteClick() {
    // 遍历删除
    state.currentSelectedGraphics.forEach(graphic => {
      _deleteGraphic(graphic)
    })
    // 重置
    _resetAllOperations()
  }

  /**
   * 更多操作点击
   */
  function handleMoreOperationClick({ key }) {
    if (key === 'visible') {
      // 选择的全部显示
      state.currentSelectedGraphics.forEach(item => {
        _updateGraphicVisible(item, true)
      })
    } else if (key === 'invisible') {
      // 选择的全部隐藏
      state.currentSelectedGraphics.forEach(item => {
        _updateGraphicVisible(item, false)
      })
    }
  }

  /**
   * 返回标绘列表
   */
  function handleReturnGraphicList() {
    // 设置当前的模式为标绘列表
    state.mode = 'List'
  }

  /**
   * 标绘名称改变
   */
  function handleGraphicNameChange(e) {
    const findGraphic = state.currentSelectedLayerGraphicList.find(
      graphic => graphic.id === state.currentGraphicObject.id
    )

    if (findGraphic) {
      findGraphic.name = e.target.value
    }
  }

  /**
   * 标绘符号改变
   */
  function handleSymbolChange({ symbol }) {
    state.currentGraphicObject.symbol = symbol
  }

  function handleDefaultSymbolChange({ symbol }) {
    const { plottingItems } = state

    plottingItems.find(item => {
      if (item.id === state.activeId) {
        item.symbol = symbol

        // 更新草图编辑器样式
        item.action()
      }
    })
  }

  /**
   * 组件初始化
   */
  function _init() {
    // 初始化绘制工具
    _initDrawTool()
  }

  /**
   * 初始化绘制工具
   */
  function _initDrawTool() {
    // 设置绘制样式
    _setSketchEditStyle()
  }

  /**
   * 设置草图编辑绘制样式
   */
  function _setSketchEditStyle() {
    setSketchStyle(_createSketchStyle())
    setSnapOption(state.drawStyle.snapOption)
  }

  /**
   * 创建草图编辑器样式
   */
  function _createSketchStyle() {
    const { drawStyle } = state

    return new SketchStyle({
      vertexStyle: zondy.symbol.Symbol.fromJSON({
        ...drawStyle.vertexStyle
      })
    })
  }

  /**
   * 更新草图编辑样式
   */
  function _updateSketchStyle(styleType) {
    const { plottingItems } = state

    plottingItems.find(item => {
      if (item.id === state.activeId) {
        const skechStyle = getSketchStyle()
        skechStyle[styleType] = zondy.symbol.Symbol.fromJSON({
          ...item.symbol
        })
      }
    })
  }

  /**
   * 开始绘制
   * @param draw 绘制对象
   */
  async function _startPlottingDrawing(draw) {
    stopDraw()
    if (!state.currentSelectedLayerId) {
      return
    }

    // 激活绘制工具进行绘制
    await asyncDrawWrapper(draw)
    _startPlottingDrawing(draw)
  }

  /**
   * 选中图形后的回调函数
   * @param graphicObject 创建的图形对象
   */
  function _selectGraphicCallBack(graphicObject) {
    state.mode = 'Edit'
    state.currentGraphicObject = graphicObject
    state.autoSelectGraphicId = graphicObject.id
  }

  /**
   * 完成图形编辑状态后的回调函数
   */
  function _completeGraphicCallBack() {
    state.mode = 'List'
    state.currentGraphicObject = null
    state.autoSelectGraphicId = ''
  }

  /**
   * 获取标绘图层列表
   */
  function _getPlottingLayers() {
    state.graphicsLayerList = layerList.value.filter(
      layer => layer.type === LayerType.graphics && layer.id.startsWith(basicPlottingTitle)
    )

    state.graphicsLayerList.forEach(layer => {
      const originLayer = getLayerById(layer.id)
      originLayer.on(LayerEventType.layerUpdate, _updateCurrentSelectedLayerGraphicList)
    })
  }

  /**
   * 切换当前layer后更新草图编辑器的layer
   */
  function _updateCurrentLayer() {
    const currentLayer = getLayerById(state.currentSelectedLayerId)
    if (!currentLayer) {
      return
    }

    setSketchLayer(currentLayer)

    state.currentSelectedLayerGraphicList = _getCurrentSelectedLayerGraphicList()
  }

  /**
   * 更新图层的图形列表
   */
  function _updateCurrentSelectedLayerGraphicList(event) {
    const updateContent = event.updateContent

    if (updateContent.length > 0) {
      if (event.layer.id === state.currentSelectedLayerId) {
        state.currentSelectedLayerGraphicList = _getCurrentSelectedLayerGraphicList()
      }

      const findLayer = state.graphicsLayerList.find(layer => layer.id === event.layer.id)
      for (let i = 0; i < updateContent.length; i++) {
        // 图层显隐事件
        if (updateContent[i].name === 'visible') {
          findLayer.visible = event.layer.visible
        }
      }
    }
  }

  /**
   * 获取图层的图形列表
   */
  function _getCurrentSelectedLayerGraphicList() {
    const currentLayer = getLayerById(state.currentSelectedLayerId)

    return currentLayer
      ? currentLayer.graphics.items.map(graphicObject => {
          if (!graphicObject.attributes.featureName) {
            graphicObject.attributes.featureName = `${graphicTypeDesc.value(graphicObject)}${state.currentSelectedLayerGraphicList.length + 1}`
          }

          return {
            id: graphicObject.id,
            visible: graphicObject.visible,
            name: graphicObject.attributes.featureName
          }
        })
      : []
  }

  /**
   * 更新可见性
   *
   * @param graphic 图形
   * @param visible 是否可见
   */
  function _updateGraphicVisible(graphic, visible) {
    const graphicObject = _getGraphicObject(graphic)

    graphic.visible = visible
    if (graphicObject) {
      if (graphicObject.visible === visible) {
        return
      }
      graphicObject.visible = visible
    }
  }

  /**
   * 重置所有操作
   */
  function _resetAllOperations() {
    state.allSelect = false
    state.currentSelectedGraphics = []
  }

  /**
   * 删除当前图层内的图形
   *
   * @param graphic 图形
   */
  function _deleteGraphic(graphic) {
    const currentLayer = getLayerById(state.currentSelectedLayerId)
    const graphicObject = _getGraphicObject(graphic)

    if (graphicObject) {
      currentLayer.remove(graphicObject)
      // 删除后需要停止绘制，从而让高亮框消失
      stopDraw()
    }
  }

  /**
   * 获取原始的图形对象
   *
   * @param graphic 图形
   * @returns 图形对象
   */
  function _getGraphicObject(graphic) {
    const currentLayer = getLayerById(state.currentSelectedLayerId)

    return currentLayer.graphics.items.find(item => item.id == graphic.id)
  }

  return {
    ...toRefs(state),
    // 下面是计算属性
    parametersVisible,
    isSelectedGraphicValid,
    isGraphicSelected,
    graphicIcon,
    graphicTypeDesc,
    activeSymbol,
    // 下面是普通数据
    emptyImage,
    pagination,
    selectSvg,
    // 下面是方法
    getCurrentSelectedLayerId,
    getPlottingItemsSymbolStyle,
    clearState,
    clear,
    showOrHideLayer,
    addLayer,
    editLayer,
    clearLayer,
    deleteLayer,
    handleEditLayerOk,
    handleEditLayerCancel,
    handlePlottingClick,
    handleSelectGraphicClick,
    handleLayerZoomToClick,
    handleGraphicAutoSelectClick,
    handleGraphicIconClick,
    handleGraphicSettingClick,
    handleGraphicDeleteClick,
    handleGraphicSelectChange,
    handleBatchOperationChange,
    handleAllSelectChange,
    handleBatchGraphicDeleteClick,
    handleMoreOperationClick,
    handleReturnGraphicList,
    handleGraphicNameChange,
    handleSymbolChange,
    handleDefaultSymbolChange
  }
}
