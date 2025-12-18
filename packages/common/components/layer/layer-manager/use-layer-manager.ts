import { reactive, toRefs, watch, onMounted, onBeforeMount, computed } from 'vue'
import type { SetupContext } from 'vue'
import type { LayerManagerProps, LayerManagerEmits } from './types'
import { LayerOperationType } from './types'
import { useView, useQueryResult } from '@mapgis/webclient-vue3-common-hooks'
import {
  defaultQueryResult,
  defaultQueryAttributeTableExpandedStyle,
  defaultQueryAttributeTableCollapsedStyle
} from '../../query/feature-query/types'
import { findLayerById, findLayerByIdAsync, isSublayer } from '@mapgis/webclient-vue3-common-utils'
import { message } from '@mapgis/webclient-vue3-ui-utils'
import {
  getLayerOperations,
  getLayerOperationConfigByLayerTypeString,
  getLayerTypeStringByType,
  getLayerOperationActionByOperationType,
  getLayerOperationComponentByOperationType
} from './layer-manager-tool'
import igsMapImageImg from './images/igs-map-image.svg'
import igsTileImg from './images/igs-tile.svg'
import igsVectorTileImg from './images/igs-vector-tile.svg'
import igsImageImg from './images/igs-image.svg'
import igsFeatureImg from './images/igs-feature.svg'
import igsSceneImg from './images/igs-scene.svg'
import arcgisMapImageImg from './images/arcgis-map-image.svg'
import arcgisVectorTileImg from './images/arcgis-vector-tile.svg'
import arcgisTileImg from './images/arcgis-tile.svg'
import wmtsImg from './images/wmts.svg'
import wmsImg from './images/wms.svg'
import wfsImg from './images/wfs.svg'
import webTileImg from './images/web-tile.svg'
import geojsonImg from './images/geojson.svg'
import graphicsImg from './images/graphics.svg'
import cesium3DTilesImg from './images/cesium-3dtiles-model-cache.svg'
import m3dImg from './images/m3d-model-cache.svg'
import terrainImg from './images/terrain.svg'
import layerImg from './images/layer.svg'
import groupLayerImg from './images/group-layer.svg'
import pntLayerImg from './images/pnt-layer.svg'
import linLayerImg from './images/lin-layer.svg'
import regLayerImg from './images/reg-layer.svg'
import surfaceLayerImg from './images/surface-layer.svg'
import annLayerImg from './images/ann-layer.svg'

export const useLayerManager = (props: LayerManagerProps, emit: SetupContext<LayerManagerEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { viewState, zondy, map } = useView()
  const {
    queryResult,
    attributeTableContainerElement,
    tryOpenAttributeTable,
    getAttributeTableMaxHeight,
    destroyAttributeTable,
    updateAttributeTableStyle
  } = useQueryResult({ queryResult: defaultQueryResult, ...props })

  const { LayerType, SubLayerType, MapEventType } = zondy.enum

  const state = reactive({
    // 搜索值
    searchValue: '',
    // 展开的节点的key列表
    expandedKeys: [],
    // 是否自动展开父节点
    autoExpandParent: true,
    // 图层操作列表
    layerOperations: {},
    // 图层树高度
    layerTreeHeight: props.layerTreeHeight,
    // 图层树数据
    layerTreeData: [],
    // 是否允许拖拽，多选不允许，只有单选才可以
    draggable: true,
    // 选择的图层的key列表
    choosedLayerKeyList: [],
    // 图层操作组件
    layerOperationComponent: null,
    // 图层操作组件属性
    layerOperationComponentProps: null,
    // 属性表构建查询参数
    attributeTableLayerParams: null,
    // 属性表构建的其他查询选项
    attributeTableQueryOtherOptions: null,
    // 属性表组件是否收起
    attributeTableCollapsed: false
  })

  // 是否进入多选模式，按住control开始多选
  let isControlKeyDown = false
  // 选择的图层项列表
  let choosedLayerItemList = []
  // 前一个选择的图层项
  let prechoosedLayerItem = null

  // 注册图层改变事件，监听图层改变顺序事件，同步图层管理UI
  map.on(MapEventType.layerChange, _hanldeMapLayerChange)

  // 注册图层加载完毕事件，同步图层管理UI
  map.on(MapEventType.layerLoaded, _handleMapLayerLoaded)

  // 图层操作组件是否有效
  const isLayerOperationComponentValid = computed(() => {
    if (!state.layerOperationComponent) {
      return false
    }

    if (state.layerOperationComponent === '') {
      return false
    }

    return true
  })

  // 图层列表数据
  const layerListData = computed(() => {
    const listData = []

    _flattenTree(state.layerTreeData, listData)

    return listData
  })

  //  图层图标
  const layerIcon = computed(() => {
    return function (layer) {
      switch (layer.type) {
        case LayerType.IGSMapImage:
          return igsMapImageImg
        case LayerType.IGSTile:
          return igsTileImg
        case LayerType.IGSVectorTile:
          return igsVectorTileImg
        case LayerType.IGSImage:
          return igsImageImg
        case LayerType.IGSFeature:
          return igsFeatureImg
        case LayerType.IGSScene:
          return igsSceneImg
        case LayerType.ArcGISMapImage:
          return arcgisMapImageImg
        case LayerType.ArcGISTile:
          return arcgisTileImg
        case LayerType.ArcGISVectorTile:
          return arcgisVectorTileImg
        case LayerType.WMTS:
          return wmtsImg
        case LayerType.WMS:
          return wmsImg
        case LayerType.WFS:
          return wfsImg
        case LayerType.GeoJSON:
          return geojsonImg
        case LayerType.M3DModelCache:
          return m3dImg
        case LayerType.cesium3DTilesModelCache:
          return cesium3DTilesImg
        case LayerType.terrain:
          return terrainImg
        case LayerType.group:
          return groupLayerImg
        case LayerType.webTile:
          return webTileImg
        case LayerType.graphics:
          return graphicsImg
        case SubLayerType.IGSSceneSubM3DCache:
          return m3dImg
        case SubLayerType.IGSSceneSubLabel:
          return annLayerImg
        case SubLayerType.IGSSceneSubTerrian:
          return terrainImg
        case SubLayerType.IGSMapImageSub:
          if (layer.originLayerType === 'Group') {
            return groupLayerImg
          } else {
            switch (layer.geomType) {
              case 'Pnt':
                return pntLayerImg
              case 'Lin':
                return linLayerImg
              case 'Reg':
                return regLayerImg
              case 'Ann':
                return annLayerImg
              case 'Surface':
                return surfaceLayerImg
              default:
                return layerImg
            }
          }
        case SubLayerType.ArcGISMapImageSub:
          if (layer.originLayerType === 'Group Layer') {
            return groupLayerImg
          } else {
            return layerImg
          }
        default:
          return layerImg
      }
    }
  })

  // 监听搜索值变化
  watch(
    () => state.searchValue,
    value => {
      const expanded = layerListData.value
        .map(item => {
          if (item.title.indexOf(value) > -1) {
            return _getLayerParentKey(item.key, state.layerTreeData)
          }
          return null
        })
        .filter((item, i, self) => item && self.indexOf(item) === i)
      state.expandedKeys = expanded
      state.autoExpandParent = true
    }
  )

  // 监听layerOpertions的变化
  watch(
    () => props.layerOperations,
    () => {
      _initLayerOperations()
    }
  )

  // 监听sharedOperations的变化
  watch(
    () => props.sharedOperations,
    () => {
      _initLayerOperations()
    }
  )

  watch(
    () => state.attributeTableCollapsed,
    newVal => {
      updateAttributeTableStyle(
        newVal ? defaultQueryAttributeTableCollapsedStyle : defaultQueryAttributeTableExpandedStyle
      )
    }
  )

  // 组件加载生命周期函数
  onMounted(() => {
    // 注册图层多选事件
    _registerChooseLayerEvents()
  })

  // 组件未加载生命周期函数
  onBeforeMount(() => {
    // 初始化图层操作列表
    _initLayerOperations()
    // 生成图层树数据
    state.layerTreeData = _generateLayerTreeData(map.layers)
    // 销毁图层多选事件
    _unregisterChooseLayerEvents()
  })

  /**
   * 图层点击
   *
   * @param {any} layerTreeItem 图层项
   * @param {any} event 点击事件对象
   */
  function handleLayerClick(layerTreeItem: any, event) {
    if (isControlKeyDown) {
      if (prechoosedLayerItem) {
        prechoosedLayerItem.operationConfig = getLayerOperationConfigByLayerTypeString(
          state.layerOperations,
          'multiChooseLayer',
          '',
          zondy,
          viewState
        )
        state.choosedLayerKeyList.push(prechoosedLayerItem.key)
        choosedLayerItemList.push(prechoosedLayerItem)
        prechoosedLayerItem = null
      }

      const chooseIdIndex = state.choosedLayerKeyList.indexOf(layerTreeItem.key)

      if (chooseIdIndex > -1) {
        // 反选
        layerTreeItem.isMultiChoosed = false
        layerTreeItem.operationConfig = getLayerOperationConfigByLayerTypeString(
          state.layerOperations,
          layerTreeItem.type,
          layerTreeItem.originLayerType,
          zondy,
          viewState
        )
        state.choosedLayerKeyList.splice(chooseIdIndex, 1)
        choosedLayerItemList.splice(chooseIdIndex, 1)
      } else {
        // 正选
        layerTreeItem.isMultiChoosed = true
        layerTreeItem.operationConfig = getLayerOperationConfigByLayerTypeString(
          state.layerOperations,
          'multiChooseLayer',
          '',
          zondy,
          viewState
        )
        state.choosedLayerKeyList.push(layerTreeItem.key)
        choosedLayerItemList.push(layerTreeItem)
      }
      // 多选图层时禁止拖拽
      state.draggable = false
    } else {
      // 只有当鼠标左键点击时才取消多选，否则还是执行多选逻辑
      if (event.button === 0) {
        // 取消之前的多选
        state.choosedLayerKeyList = []
        choosedLayerItemList = []
        _cancelMultiChooseLayer(state.layerTreeData)
        // 关闭重命名和透明度调整面板
        handleTitlePanelCloseClick(state.layerTreeData)
        handleOpacityPanelCloseClick(state.layerTreeData)

        // 单选当前的图层项
        layerTreeItem.isMultiChoosed = true
        if (!prechoosedLayerItem) {
          prechoosedLayerItem = layerTreeItem
        } else {
          if (prechoosedLayerItem.key === layerTreeItem.key) {
            // 如果仍然是点击的自己，则不修改选择状态
            return
          }

          prechoosedLayerItem.isMultiChoosed = false
          prechoosedLayerItem = layerTreeItem
        }

        // 单选图层时允许拖拽
        state.draggable = true
      }
    }
  }

  /**
   * 图层工具点击
   *
   * @param {any} layerTreeItem 图层项
   * @param {any} event 点击事件对象
   */
  function handleLayerToolClick(layerTreeItem: any, event) {
    // 如果在多选列表中，阻止事件冒泡
    if (state.choosedLayerKeyList.indexOf(layerTreeItem.key) > -1) {
      event.stopPropagation()
    }
  }

  /**
   * 图层展开事件

   */
  function handleLayerExpand(keys: string[]) {
    state.expandedKeys = keys
    state.autoExpandParent = false
  }

  /**
   * 图层顺序变化事件
   *
   * @param payload 图层顺序变化事件对象
   */
  function handleLayerDrop({ dragNode, node, dropPosition, dropToGap }) {
    const dropKey = node.key
    const dragKey = dragNode.key
    const dropPos = node.pos.split('-')
    const realDropPosition = dropPosition - Number(dropPos[dropPos.length - 1])

    const loop = (layerTreeData, key, callback) => {
      layerTreeData.forEach((item, index) => {
        if (item.key === key) {
          return callback(item, index, layerTreeData)
        }
        // 不递归，只处理第一级，只允许map下面的直接子图层顺序调整
        // if (item.children) {
        //   return loop(item.children, key, callback)
        // }
      })
    }

    // 只处理插入为兄弟节点的情况
    if (dropToGap) {
      const treeData = [...state.layerTreeData]

      let dragObj
      loop(treeData, dragKey, (item, index, data) => {
        data.splice(index, 1)
        dragObj = item
      })

      // 如果找不到拖拽节点，直接返回
      if (!dragObj) {
        return
      }

      const dragLayer = findLayerById({
        layerId: dragObj.layerId,
        sublayerId: dragObj.sublayerId,
        map
      })

      let layerTreeData
      let dropObjIndex

      loop(treeData, dropKey, (_item, index: number, data) => {
        layerTreeData = data
        dropObjIndex = index
      })

      if (layerTreeData) {
        if (realDropPosition === -1) {
          layerTreeData.splice(dropObjIndex, 0, dragObj)

          map.reorder(dragLayer, dropObjIndex)
        } else {
          layerTreeData.splice(dropObjIndex + 1, 0, dragObj)

          map.reorder(dragLayer, dropObjIndex + 1)
        }

        state.layerTreeData = treeData
      }
    }
  }

  /**
   * 图层操作点击事件
   *
   * @param {any} event 点击事件对象
   * @param {any} layerTreeItem 图层项
   */
  async function handleLayerOperationClick({ layerOperationType }, layerTreeItem: any) {
    let payload
    let action
    let component

    switch (layerOperationType) {
      case LayerOperationType.visible:
        layerTreeItem.visible = !layerTreeItem.visible
        payload = await _getMultiChooseLayerPayload(layerTreeItem)
        payload.visible = layerTreeItem.visible
        action = getLayerOperationActionByOperationType(
          state.layerOperations[getLayerTypeStringByType(payload.layerType, zondy)],
          LayerOperationType.visible
        )
        action(payload)
        break
      case LayerOperationType.opacity:
        for (let index = 0; index < choosedLayerItemList.length; index++) {
          if (choosedLayerItemList[index].type === SubLayerType.IGSMapImageSub) {
            message.warning('图层中包含地图图片子图层，无法设置其透明度')
            break
          } else if (choosedLayerItemList[index].type === SubLayerType.WMSSub) {
            message.warning('图层中包含WMS子图层，无法设置其透明度')
            break
          } else if (choosedLayerItemList[index].type === SubLayerType.IGSSceneSubTerrian) {
            message.warning('图层中包含地形子图层，无法设置其透明度')
            break
          }
        }
        if (layerTreeItem.type !== SubLayerType.IGSMapImageSub) {
          _showOpacityPanel(layerTreeItem.key, state.layerTreeData)
        }
        break
      case LayerOperationType.rename:
        _showTitlePanel(layerTreeItem.key, state.layerTreeData)
        break
      default:
        payload = await _getMultiChooseLayerPayload(layerTreeItem)
        action = getLayerOperationActionByOperationType(
          state.layerOperations[getLayerTypeStringByType(payload.layerType, zondy)],
          layerOperationType
        )
        if (action) {
          action(payload)
        } else {
          component = getLayerOperationComponentByOperationType(
            state.layerOperations[getLayerTypeStringByType(payload.layerType, zondy)],
            layerOperationType
          )
          if (component) {
            state.layerOperationComponent = component
            state.layerOperationComponentProps = { ...payload }
          }
        }

        break
    }
  }

  /**
   * 图层透明度变化事件
   * @param {any} layerTreeItem 图层项
   */
  async function handleLayerOpacityChange(layerTreeItem: any) {
    const payload = await _getMultiChooseLayerPayload(layerTreeItem)

    payload.opacity = layerTreeItem.opacity

    const action = getLayerOperationActionByOperationType(
      state.layerOperations[getLayerTypeStringByType(payload.layerType, zondy)],
      LayerOperationType.opacity
    )

    action(payload)
  }

  /**
   * 图层标题变化事件
   *
   * @param {any} layerTreeItem 图层项
   */
  async function handleLayerTitleChange(layerTreeItem: any) {
    const payload = await _getMultiChooseLayerPayload(layerTreeItem)

    payload.title = layerTreeItem.title

    const action = getLayerOperationActionByOperationType(
      state.layerOperations[getLayerTypeStringByType(payload.layerType, zondy)],
      LayerOperationType.rename
    )

    action(payload)
  }

  /**
   * 关闭透明度面板事件
   *
   * @param {Array<any>} layers 图层树对象数组
   */
  function handleOpacityPanelCloseClick(layers: Array<any>) {
    for (let index = 0; index < layers.length; index++) {
      layers[index].showOpacity = false

      if (layers[index].children.length > 0) {
        handleOpacityPanelCloseClick(layers[index].children)
      }
    }
  }

  /**
   * 关闭修改标题面板事件
   *
   * @param {Array<any>} layers 图层树对象数组
   */
  function handleTitlePanelCloseClick(layers) {
    for (let index = 0; index < layers.length; index++) {
      layers[index].showTitle = false

      if (layers[index].children.length > 0) {
        handleTitlePanelCloseClick(layers[index].children)
      }
    }
  }

  /**
   * 返回图层管理
   */
  function handleReturnLayerManager() {
    state.layerOperationComponent = null
    state.layerOperationComponentProps = null
  }

  /**
   * 生成图层树数据
   *
   * @param {Array<any>} layers 图层对象数组
   */
  function _generateLayerTreeData(layers: Array<any>) {
    const treeData = []

    layers.forEach(layer => {
      const isSublayerType = isSublayer(layer, zondy)

      if (layer.loadStatus === 'loaded' || isSublayerType) {
        // 2D模式下不展示如下图层
        if (viewState.viewMode === '2D') {
          switch (layer.type) {
            case LayerType.modelCache:
            case LayerType.M3DModelCache:
            case LayerType.IGSScene:
            case LayerType.cesium3DTilesModelCache:
            case LayerType.terrain:
            case LayerType.S3MModelCache:
            case LayerType.ISScene:
            case SubLayerType.IGSSceneSubM3DCache:
            case SubLayerType.IGSSceneSubMapRef:
            case SubLayerType.IGSSceneSubLabel:
            case SubLayerType.IGSSceneSub:
            case SubLayerType.IGSSceneSubTerrian:
            case SubLayerType.ISSceneSub:
            case SubLayerType.ISSceneSubS3MCacheSub:
              return
            default:
              break
          }
        }

        const layerTreeItem = {
          title: layer.title,
          key: layer.id,
          layerId: null,
          sublayerId: null,
          type: layer.type,
          originLayerType: layer.originLayerType,
          // geomType不一定每个图层都有，对于MapGIS地图服务子图层和ArcGIS地图服务子图层存在
          geomType: layer.geomType,
          visible: layer.visible,
          isMultiChoosed: false,
          showTitle: false,
          showOpacity: false,
          opacity: layer.opacity,
          operationConfig: getLayerOperationConfigByLayerTypeString(
            state.layerOperations,
            layer.type,
            layer.originLayerType,
            zondy,
            viewState
          ),
          children: []
        }

        if (isSublayerType) {
          layerTreeItem.layerId = layer.layer.id
          layerTreeItem.sublayerId = layer.id
          layerTreeItem.key = `${layer.layer.id}/${layer.id}`
        } else {
          layerTreeItem.layerId = layer.id
        }

        // 如果还在多选列表中
        if (state.choosedLayerKeyList.indexOf(layerTreeItem.key) > -1) {
          layerTreeItem.isMultiChoosed = true
          layerTreeItem.operationConfig = getLayerOperationConfigByLayerTypeString(
            state.layerOperations,
            'multiChooseLayer',
            '',
            zondy,
            viewState
          )
        }

        /*
         * fix(30546): Vue3图层管理组件，对接最新的图层capabilties属性
         * 修改说明: 图层管理组件对接组图层
         * 版权所有: 武汉中地数码科技有限公司
         * 修改人: 杨琨 2025-12-18
         */
        // 根据图层类型获取子图层数组
        switch (layer.type) {
          case LayerType.group:
            layerTreeItem.children = _generateLayerTreeData(layer.layers)
            break
          case LayerType.WMTS:
            layerTreeItem.children = _generateLayerTreeData([layer.activeLayer])
            break
          case LayerType.IGSScene:
          case LayerType.ISScene:
            layerTreeItem.children = _generateLayerTreeData(layer.activeScene.sublayers)
            break
          default:
            if (layer.sublayers) {
              layerTreeItem.children = _generateLayerTreeData(layer.sublayers)
            }
            break
        }

        treeData.push(layerTreeItem)
      }
    })

    return treeData
  }

  /**
   * 初始化各类图层操作列表
   */
  function _initLayerOperations() {
    state.layerOperations = getLayerOperations(props.layerOperations, props.sharedOperations, _getActionByOperationType)
  }

  /**
   * 根据编辑项类型，获取编辑项对应的操作函数
   *
   * @param {LayerOperationType} layerOperationType 操作类型
   * @return {Function} 编辑项对应的操作函数
   */
  function _getActionByOperationType(layerOperationType: LayerOperationType): Function {
    switch (layerOperationType) {
      case LayerOperationType.zoomTo:
        // 缩放至
        return payload => {
          const { layerId, sublayerId } = payload

          _updateLayers(layerId, sublayerId, layer => {
            /*
             * fix(26990): 【common】-【图层管理】对于三维服务图层执行缩放至，结果失败
             * 修改说明: 通过图层对象进行跳转，若跳转失败则goTo方法会给出失败回调，在回调中显示错误提示，错误提示功能在@mapgis/webclient-common@17.5.42版本提供
             * 版权所有: 武汉中地数码科技有限公司
             * 修改人: 杨琨 2025-7-18
             */
            viewState.view.goTo({
              layer
            })
          })
        }
      case LayerOperationType.rename:
        // 重命名
        return payload => {
          const { layerId, sublayerId, title } = payload

          _updateLayers(layerId, sublayerId, layer => {
            layer.title = title
          })
        }
      case LayerOperationType.opacity:
        // 透明度
        return payload => {
          const { layerId, sublayerId, opacity } = payload

          let showMessageOnce = false
          _updateLayers(layerId, sublayerId, layer => {
            if (layer.type === SubLayerType.IGSMapImageSub) {
              if (showMessageOnce) {
                showMessageOnce = false
                message.warning('图层中包含地图图片子图层，无法设置其透明度')
              }
            }
            layer.opacity = opacity
          })
        }
      case LayerOperationType.visible:
        // 图层显隐
        return payload => {
          const { layerId, sublayerId } = payload

          _updateLayers(layerId, sublayerId, layer => {
            layer.visible = !layer.visible
            state.layerTreeData = _generateLayerTreeData(map.layers)
          })
        }
      case LayerOperationType.delete:
        // 删除
        return payload => {
          const { layerId, sublayerId } = payload

          if (sublayerId && sublayerId.length > 0) {
            message.warning('图层中包含子图层，目前子图层无法删除')
          }

          _updateLayers(layerId, sublayerId, layer => {
            map.remove(layer)
            state.layerTreeData = _generateLayerTreeData(map.layers)
          })
        }
      case LayerOperationType.layerRaise:
        // 上移一层
        return payload => {
          const { layerId, sublayerId } = payload

          if (sublayerId && sublayerId.length > 0) {
            message.warning('图层中包含子图层，子图层无法调整顺序')
          }

          _updateLayers(layerId, sublayerId, layer => {
            const index = map.layers.indexOf(layer)
            map.reorder(layer, index - 1)
          })
        }
      case LayerOperationType.layerLower:
        // 下移一层
        return payload => {
          const { layerId, sublayerId } = payload

          if (sublayerId && sublayerId.length > 0) {
            message.warning('图层中包含子图层，子图层无法调整顺序')
          }

          _updateLayers(layerId, sublayerId, layer => {
            const index = map.layers.indexOf(layer)
            map.reorder(layer, index + 1)
          })
        }
      case LayerOperationType.toTop:
        // 置顶
        return payload => {
          const { layerId, sublayerId } = payload

          if (sublayerId && sublayerId.length > 0) {
            message.warning('图层中包含子图层，子图层无法调整顺序')
          }

          _updateLayers(layerId, sublayerId, layer => {
            map.reorder(layer, 0)
          })
        }
      case LayerOperationType.toBottom:
        // 置底
        return payload => {
          const { layerId, sublayerId } = payload

          if (sublayerId && sublayerId.length > 0) {
            message.warning('图层中包含子图层，子图层无法调整顺序')
          }

          _updateLayers(layerId, sublayerId, layer => {
            map.reorder(layer, map.layers.length + 1)
          })
        }
      case LayerOperationType.reorder:
        // 调序
        return payload => {
          const { layerId, sublayerId, index } = payload

          if (sublayerId && sublayerId.length > 0) {
            message.warning('图层中包含子图层，子图层无法调整顺序')
          }

          _updateLayers(layerId, sublayerId, layer => {
            map.reorder(layer, index)
          })
        }
      case LayerOperationType.table:
        return payload => {
          const { layerId, sublayerId } = payload
          findLayerByIdAsync({
            layerId,
            sublayerId,
            map,
            callback: layer => {
              // 构建查询对象
              state.attributeTableLayerParams = {
                layer
              }

              state.attributeTableQueryOtherOptions = {}
              state.attributeTableCollapsed = false

              tryOpenAttributeTable()
            }
          })
        }
      default:
        return null
    }
  }

  /**
   * 批量更新图层属性
   *
   * @param {String} layerId 图层Id
   * @param {String} sublayerId 子图层Id
   * @param {Function} callback 找到图层后执行的回调函数
   */
  function _updateLayers(layerId: string, sublayerId: string, callback: Function) {
    if (Array.isArray(layerId)) {
      for (let index = 0; index < layerId.length; index++) {
        findLayerByIdAsync({
          layerId: layerId[index],
          sublayerId: sublayerId[index],
          map,
          callback: layer => {
            if (callback && layer) {
              callback(layer)
            }
          }
        })
      }
    } else {
      findLayerByIdAsync({
        layerId,
        sublayerId,
        map,
        callback: layer => {
          if (callback && layer) {
            callback(layer)
          }
        }
      })
    }
  }

  /**
   * 注册多选图层的鼠标和键盘事件
   */
  function _registerChooseLayerEvents() {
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
   */
  function _unregisterChooseLayerEvents() {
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
   * 取消多选图层
   *
   * @param layerItems 图层项列表
   */
  function _cancelMultiChooseLayer(layerItems) {
    layerItems.forEach(layerItem => {
      layerItem.isMultiChoosed = false
      layerItem.operationConfig = getLayerOperationConfigByLayerTypeString(
        state.layerOperations,
        layerItem.type,
        layerItem.originLayerType,
        zondy,
        viewState
      )
      if (layerItem.children.length > 0) {
        _cancelMultiChooseLayer(layerItem.children)
      }
    })
  }

  /**
   * 获取多选图层事件对象
   *
   * @param {any} layerTreeItem 图层树中一个图层对应的JSON对象
   * @return {any} 多选图层事件对象
   */
  async function _getMultiChooseLayerPayload(layerTreeItem: any): Promise<any> {
    const payload = {
      layerId: layerTreeItem.layerId,
      sublayerId: layerTreeItem.sublayerId,
      layerType: layerTreeItem.type,
      layer: null
    }

    if (choosedLayerItemList.length > 0) {
      const layerIds = []
      const sublayerIds = []

      for (let index = 0; index < choosedLayerItemList.length; index++) {
        layerIds.push(choosedLayerItemList[index].layerId)
        sublayerIds.push(choosedLayerItemList[index].sublayerId)
      }

      payload.layerId = layerIds
      payload.sublayerId = sublayerIds
      payload.layerType = 'multiChooseLayer'
    } else {
      await findLayerByIdAsync({
        layerId: payload.layerId,
        sublayerId: payload.sublayerId,
        map,
        callback: layer => {
          payload.layer = layer
        }
      })
    }
    return payload
  }

  /**
   * 显示图层标题修改面板
   *
   * @param {String} layerId 图层Id
   * @param {Array<any>} layerTreeData 图层树对象数组
   */
  function _showTitlePanel(layerId: String, layerTreeData: Array<any>) {
    layerTreeData.forEach(layerDataItem => {
      if (layerDataItem.key === layerId) {
        layerDataItem.showTitle = true
      } else {
        layerDataItem.showTitle = false
      }

      if (layerDataItem.children.length > 0) {
        _showTitlePanel(layerId, layerDataItem.children)
      }
    })

    handleOpacityPanelCloseClick(layerTreeData)
  }

  /**
   * 显示图层透明度修改面板
   *
   * @param {String} layerId 图层Id或子图层Id
   * @param {Array<any>} layerTreeData 图层树对象数组
   */
  function _showOpacityPanel(layerId: String, layerTreeData: Array<any>) {
    layerTreeData.forEach(layerDataItem => {
      if (layerDataItem.key === layerId) {
        layerDataItem.showOpacity = true
      } else {
        layerDataItem.showOpacity = false
      }

      if (layerDataItem.children.length > 0) {
        _showOpacityPanel(layerId, layerDataItem.children)
      }
    })

    handleTitlePanelCloseClick(layerTreeData)
  }

  /**
   * 获取父节点的key
   *
   * @param key 图层树节点的key
   * @param treeData 树数据
   * @returns 父节点的key
   */
  function _getLayerParentKey(key, treeData) {
    let parentKey
    for (let i = 0; i < treeData.length; i++) {
      const node = treeData[i]
      if (node.children) {
        if (node.children.some(item => item.key === key)) {
          parentKey = node.key
        } else if (_getLayerParentKey(key, node.children)) {
          parentKey = _getLayerParentKey(key, node.children)
        }
      }
    }
    return parentKey
  }

  /**
   * 平铺后的列表
   *
   * @param tree 树
   * @param list 列表
   * @returns 平铺后的列表
   */
  function _flattenTree(tree, list = []) {
    tree.forEach(node => {
      // 将当前节点添加到列表中
      list.push(node)

      // 如果当前节点有子节点，则递归处理
      if (node.children) {
        _flattenTree(node.children, list)
      }
    })
    return list
  }

  function _hanldeMapLayerChange(event) {
    if (event.moved.length > 0 || event.added.length > 0 || event.removed.length > 0) {
      state.layerTreeData = _generateLayerTreeData(map.layers)
    }
  }

  function _handleMapLayerLoaded() {
    state.layerTreeData = _generateLayerTreeData(map.layers)
  }

  return {
    ...toRefs(state),
    queryResult,
    attributeTableContainerElement,
    // 下面是计算属性
    isLayerOperationComponentValid,
    layerIcon,
    // 下面是方法
    handleLayerExpand,
    handleLayerDrop,
    handleLayerClick,
    handleLayerToolClick,
    handleLayerOpacityChange,
    handleLayerTitleChange,
    handleLayerOperationClick,
    handleOpacityPanelCloseClick,
    handleTitlePanelCloseClick,
    handleReturnLayerManager,
    getAttributeTableMaxHeight,
    destroyAttributeTable
  }
}
