import { reactive, toRefs, onMounted, onUnmounted, watch } from 'vue'
import type { SetupContext } from 'vue'
import type {
  LayerManagerTreeProps,
  LayerManagerTreeMenuProps,
  LayerManagerTreeEmits,
  LayerManagerTreeMenuEmits
} from '../types'
import type { AntTreeNodeDropEvent } from 'ant-design-vue/es/tree'
import EditMenuType from '../enum/editMenuType'
import { useView } from '@mapgis/webclient-vue3-common-hooks'
import { getMenuConfigByLayerName } from '../layer-manager-tool'

export const useLayerManagerTree = (
  props: LayerManagerTreeProps,
  emit: SetupContext<LayerManagerTreeEmits>['emit']
) => {
  const { zondy } = useView()
  void props
  void emit

  // 注册多选图层的鼠标和键盘事件
  let isControlKeyDown = false
  let chooseLayerIDs = []
  let chooseLayerJSONs = []
  let prevhooseLayerJSON = null

  /**
   * 注册多选图层的鼠标和键盘事件
   */
  const _registChoseLayerEvents = () => {
    window.addEventListener('keydown', function (event) {
      if (event.key === 'Control') {
        isControlKeyDown = true
      }
    })
    window.addEventListener('keyup', function (event) {
      if (event.key === 'Control') {
        isControlKeyDown = false
      }
    })
  }

  /**
   * 注销多选图层的鼠标和键盘事件
   * @private
   */
  const _unregisterChoseLayerEvents = () => {
    window.removeEventListener('keydown', function (event) {
      if (event.key === 'Control') {
        isControlKeyDown = true
      }
    })
    window.removeEventListener('keyup', function (event) {
      if (event.key === 'Control') {
        isControlKeyDown = false
      }
    })
  }

  /**
   * 图层鼠标左键点击事件
   * @param {any} layerTreeItem 图层树中一个图层对应的JSON对象
   * */
  const _onClickLayer = (layerTreeItem: any) => {
    if (isControlKeyDown) {
      if (prevhooseLayerJSON) {
        prevhooseLayerJSON.menuConfig = getMenuConfigByLayerName(state.layerOpertions, 'multiChooseLayer', zondy)
        chooseLayerIDs.push(prevhooseLayerJSON.key)
        chooseLayerJSONs.push(prevhooseLayerJSON)
        prevhooseLayerJSON = null
      }
      const chooseIdIndex = chooseLayerIDs.indexOf(layerTreeItem.layerId)
      if (chooseIdIndex > -1) {
        layerTreeItem.isMultiChoosed = false
        layerTreeItem.menuConfig = getMenuConfigByLayerName(state.layerOpertions, layerTreeItem.type, zondy)
        chooseLayerIDs.splice(chooseIdIndex, 1)
        chooseLayerJSONs.splice(chooseIdIndex, 1)
      } else {
        layerTreeItem.isMultiChoosed = true
        layerTreeItem.menuConfig = getMenuConfigByLayerName(state.layerOpertions, 'multiChooseLayer', zondy)
        chooseLayerIDs.push(layerTreeItem.layerId)
        chooseLayerJSONs.push(layerTreeItem)
      }
    } else {
      chooseLayerJSONs.forEach(layerTreeItem => {
        layerTreeItem.isMultiChoosed = false
        layerTreeItem.menuConfig = getMenuConfigByLayerName(state.layerOpertions, layerTreeItem.type, zondy)
      })
      chooseLayerIDs = []
      chooseLayerJSONs = []
      layerTreeItem.isMultiChoosed = true
      if (!prevhooseLayerJSON) {
        prevhooseLayerJSON = layerTreeItem
      } else {
        prevhooseLayerJSON.isMultiChoosed = false
        prevhooseLayerJSON = layerTreeItem
      }
    }
    // layerTreeItem.menuConfig = getMenuConfigByLayerName(state.layerOpertions, layerTreeItem.type, zondy)
    state.treeData.forEach(layerTreeItem => {
      layerTreeItem.showOpacity = false
      layerTreeItem.showTitle = false
    })
  }

  /**
   * 图层顺序变化事件
   * @param {AntTreeNodeDropEvent} payload 图层顺序变化事件对象
   * */
  const _onLayerNodeDrop = (payload: AntTreeNodeDropEvent) => {
    // 当前节点要移动到的位置
    const moveToIndex = payload.dropPosition === -1 ? 0 : payload.dropPosition
    // 计算要移动节点的位置
    let moveNodeIndex = -1
    for (let index = 0; index < state.treeData.length; index++) {
      if (state.treeData[index].key === payload.dragNode.key) {
        moveNodeIndex = index
        break
      }
    }
    // 移动节点
    if (moveToIndex !== -1) {
      const moveNode = state.treeData.splice(moveNodeIndex, 1)[0]
      state.treeData.splice(moveToIndex, 0, moveNode)
      // 发送图层顺序改变事件
      emit('layerIndexChanged', {
        layerId: moveNode.layerId,
        sublayerId: moveNode.sublayerId,
        index: moveToIndex
      })
    }
  }

  /**
   * 图层显隐变化事件
   * @param {any} layerTreeItem 图层树中一个图层对应的JSON对象
   * */
  const _layerVisibleChanged = (layerTreeItem: any) => {
    layerTreeItem.visible = !layerTreeItem.visible
    const payload = {
      layerId: layerTreeItem.layerId,
      sublayerId: layerTreeItem.sublayerId,
      visible: layerTreeItem.opacity,
      layerType: layerTreeItem.type
    }
    if (chooseLayerJSONs.length > 0) {
      const layerIds = []
      const sublayerIds = []
      for (let index = 0; index < chooseLayerJSONs.length; index++) {
        layerIds.push(chooseLayerJSONs[index].layerId)
        sublayerIds.push(chooseLayerJSONs[index].sublayerId)
      }
      payload.layerId = layerIds
      payload.sublayerId = sublayerIds
    }
    // 发送图层顺序改变事件
    emit('layerVisibleChanged', payload)
  }

  /**
   * 图层透明度变化事件
   * @param {any} layerTreeItem 图层树中一个图层对应的JSON对象
   * */
  const _changeLayerOpacity = (layerTreeItem: any) => {
    const payload = {
      layerId: layerTreeItem.layerId,
      sublayerId: layerTreeItem.sublayerId,
      opacity: layerTreeItem.opacity,
      layerType: layerTreeItem.type
    }
    if (chooseLayerJSONs.length > 0) {
      const layerIds = []
      const sublayerIds = []
      for (let index = 0; index < chooseLayerJSONs.length; index++) {
        layerIds.push(chooseLayerJSONs[index].layerId)
        sublayerIds.push(chooseLayerJSONs[index].sublayerId)
      }
      payload.layerId = layerIds
      payload.sublayerId = sublayerIds
    }
    // 发送图层透明度改变事件
    emit('layerOpacityChanged', payload)
  }

  /**
   * 图层标题变化事件
   * @param {any} layerTreeItem 图层树中一个图层对应的JSON对象
   * */
  const _changeLayerTitle = (layerTreeItem: any) => {
    // 发送图层名称改变事件
    emit('layerTitleChanged', {
      layerId: layerTreeItem.layerId,
      sublayerId: layerTreeItem.sublayerId,
      title: layerTreeItem.title,
      layerType: layerTreeItem.type
    })
  }

  /**
   * 显示图层标题修改面板
   * @param {any} payload 事件对象
   * */
  const _showTitlePanel = (payload: any) => {
    const { layerId } = payload
    for (let index = 0; index < state.treeData.length; index++) {
      if (state.treeData[index].key === layerId) {
        state.treeData[index].showTitle = true
      } else {
        state.treeData[index].showTitle = false
      }
    }
  }

  /**
   * 显示图层透明度修改面板
   * @param {any} payload 事件对象
   * */
  const _showOpacityPanel = (payload: any) => {
    const { layerId } = payload
    for (let index = 0; index < state.treeData.length; index++) {
      if (state.treeData[index].key === layerId) {
        state.treeData[index].showOpacity = true
      } else {
        state.treeData[index].showOpacity = false
      }
    }
  }

  // 状态数据，先生成最终的layerOpertions后，才能生成treeData
  const state = reactive({
    treeData: [],
    layerOpertions: props.layerOpertions,
    layerTreeHeight: props.layerTreeHeight
  })

  // 监听搜索内容的变化
  watch(
    () => props.treeData,
    treeData => {
      state.treeData = treeData
    }
  )

  // 组件生命周期函数
  onMounted(() => {
    _registChoseLayerEvents()
  })

  // 组件生命周期函数
  onUnmounted(() => {
    _unregisterChoseLayerEvents()
  })

  return {
    ...toRefs(state),
    _onLayerNodeDrop,
    _onClickLayer,
    _layerVisibleChanged,
    _registChoseLayerEvents,
    _changeLayerOpacity,
    _changeLayerTitle,
    _showTitlePanel,
    _showOpacityPanel
  }
}

export const useLayerManagerTreeMenu = (
  props: LayerManagerTreeMenuProps,
  emit: SetupContext<LayerManagerTreeMenuEmits>['emit']
) => {
  void emit

  /**
   * 根据编写配置获取编辑项对应的功能函数
   * @private
   * @param {any} layerTreeItem 图层树中一个图层对应的JSON对象
   * @return {any} 编辑项对应的功能函数
   */
  const _getActionPayload = (layerTreeItem: any): any => {
    return {
      layerId: layerTreeItem.layerId,
      sublayerId: layerTreeItem.sublayerId,
      layerType: layerTreeItem.type
    }
  }

  /**
   * 获取基础编辑配置
   * @return {any} 基础编辑配置
   */
  const _getNormalConfigs = (): any => {
    const _normalConfigs = []
    for (let index = 0; index < props.menuConfig.length; index++) {
      if (
        props.menuConfig[index].id === EditMenuType.opacity ||
        props.menuConfig[index].id === EditMenuType.zoomTo ||
        props.menuConfig[index].id === EditMenuType.visible
      ) {
        _normalConfigs.push(props.menuConfig[index])
      }
    }
    return _normalConfigs
  }

  /**
   * 获取编辑配置
   * @return {any} 编辑配置
   */
  const _getSettingConfigs = () => {
    const _settingConfigs = []
    for (let index = 0; index < props.menuConfig.length; index++) {
      if (
        props.menuConfig[index].id === EditMenuType.layerStyle ||
        props.menuConfig[index].id === EditMenuType.labelStyle ||
        props.menuConfig[index].id === EditMenuType.attribute ||
        props.menuConfig[index].id === EditMenuType.info ||
        props.menuConfig[index].id === EditMenuType.rename
      ) {
        _settingConfigs.push(props.menuConfig[index])
      }
    }
    return _settingConfigs
  }

  /**
   * 获取排序配置
   * @return {any} 排序配置
   */
  const _getReorderConfigs = () => {
    const _reorderConfigs = []
    for (let index = 0; index < props.menuConfig.length; index++) {
      if (
        props.menuConfig[index].id === EditMenuType.toTop ||
        props.menuConfig[index].id === EditMenuType.toBottom ||
        props.menuConfig[index].id === EditMenuType.layerRaise ||
        props.menuConfig[index].id === EditMenuType.layerLower
      ) {
        _reorderConfigs.push(props.menuConfig[index])
      }
    }
    return _reorderConfigs
  }

  /**
   * 获取删除配置
   * @return {any} 删除配置
   */
  const _getDeleteConfig = () => {
    let _deleteConfig = null
    for (let index = 0; index < props.menuConfig.length; index++) {
      if (props.menuConfig[index].id === EditMenuType.delete) {
        _deleteConfig = props.menuConfig[index]
        break
      }
    }
    return _deleteConfig
  }

  /**
   * 点击配置项时执行对应的操作
   * @param {any} config 配置项对象
   * @param {any} payload 事件对象
   */
  const _clickAction = (config: any, payload: any) => {
    switch (config.id) {
      case EditMenuType.rename:
        emit('showTitlePanel', {
          layerId: payload.layerId,
          sublayerId: payload.sublayerId,
          layerType: payload.layerType
        })
        break
      case EditMenuType.opacity:
        emit('showOpacityPanel', {
          layerId: payload.layerId,
          sublayerId: payload.sublayerId,
          layerType: payload.layerType
        })
        break
      case EditMenuType.visible:
        emit('layerVisibleChanged', {
          layerId: payload.layerId,
          sublayerId: payload.sublayerId,
          layerType: payload.layerType
        })
        break
      default:
        config.action(payload)
        break
    }
  }

  // 状态数据
  const state = reactive({
    normalConfigs: _getNormalConfigs(),
    settingConfigs: _getSettingConfigs(),
    reorderConfigs: _getReorderConfigs(),
    deleteConfig: _getDeleteConfig(),
    layerTreeItem: props.layerTreeItem
  })

  return { ...toRefs(state), _getActionPayload, _clickAction }
}
