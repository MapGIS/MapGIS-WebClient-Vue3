import { reactive, toRefs, onBeforeMount, watch } from 'vue'
import type { SetupContext } from 'vue'
import type { LayerManagerProps, LayerManagerEmits } from './types'
import EditMenuType from './enum/editMenuType'
import { EidtTabType } from './types'
import { useView } from '@mapgis/webclient-vue3-common-hooks'
import { findLayerByIdAsync, isSublayer } from '@mapgis/webclient-vue3-common-utils'
import { getMenuConfigByLayerName, getEditMenuConfig, getLayerNameByType, getActionByType } from './layer-manager-tool'

export const useLayerManager = (props: LayerManagerProps, emit: SetupContext<LayerManagerEmits>['emit']) => {
  void props
  void emit

  const { viewState, zondy, map } = useView()
  const { view, viewMode } = viewState
  const { LayerType, SubLayerType } = zondy.enum

  // 注册图层改变事件，监听图层改变顺序事件，同步图层管理UI
  map.on('map-layer-change', event => {
    if (event.moved.length > 0) {
      state.treeData = _generateTreeData(map.layers)
    }
  })

  // 注册图层加载完毕事件，同步图层管理UI
  map.on('map-layer-loaded', () => {
    state.treeData = _generateTreeData(map.layers)
  })

  // 初始化图层管理组件
  const _init = () => {
    state.layerOpertions = getEditMenuConfig(props.layerOpertions, _getActionByEditMenuType)
    state.treeData = _generateTreeData(map.layers)
  }

  /**
   * 生成图层树需要的数据
   * @param {Array<any>} layers 图层对象数组
   * */
  const _generateTreeData = (layers: Array<any>) => {
    const treeData = []
    layers.forEach(layer => {
      let _layerJSON = null
      const isSublayerType = isSublayer(layer, zondy)
      if (layer.loadStatus === 'loaded' || isSublayerType) {
        // 2D模式下不展示如下图层
        if (viewMode === '2D') {
          switch (layer.type) {
            case LayerType.modelCache:
            case LayerType.m3dCache:
            case LayerType.IGSScene:
            case LayerType.cesium3DTilesModelCache:
            case LayerType.terrain:
            case LayerType.s3m:
            case LayerType.iserverScene:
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
        if (layer.toJSON) {
          _layerJSON = layer.toJSON()
        } else {
          _layerJSON = layer
        }
        const _layerTreeItem = {
          title: _layerJSON.title,
          key: _layerJSON.id,
          layerId: null,
          sublayerId: null,
          type: _layerJSON.type,
          visible: _layerJSON.visible,
          isMultiChoosed: false,
          showOpacity: false,
          opacity: _layerJSON.opacity * 100,
          showTitle: false,
          menuConfig: getMenuConfigByLayerName(state.layerOpertions, _layerJSON.type, zondy),
          children: []
        }
        if (isSublayerType) {
          _layerTreeItem.layerId = layer.layer.id
          _layerTreeItem.sublayerId = layer.id
        } else {
          _layerTreeItem.layerId = layer.id
        }
        if (layer.sublayers) {
          _layerTreeItem.children = _generateTreeData(layer.sublayers)
        }
        treeData.push(_layerTreeItem)
      }
    })

    return treeData
  }

  /**
   * 根据编辑项类型，获取编辑项对应的操作函数
   * @private
   * @param {EditMenuType} editMenuType common的图层类型
   * @return {Function} 编辑项对应的操作函数
   * */
  const _getActionByEditMenuType = (editMenuType: EditMenuType): Function => {
    switch (editMenuType) {
      case EditMenuType.zoomTo:
        return payload => {
          const { layerId, sublayerId } = payload
          findLayerByIdAsync({
            layerId,
            sublayerId,
            map,
            zondy,
            callback: layer => {
              if (layer) {
                view.goTo({
                  target: layer.extent
                })
              }
            }
          })
        }
      case EditMenuType.rename:
        return payload => {
          const { layerId, sublayerId, title } = payload
          findLayerByIdAsync({
            layerId,
            sublayerId,
            map,
            zondy,
            callback: layer => {
              if (layer) {
                layer.title = title
              }
            }
          })
        }
      case EditMenuType.opacity:
        return payload => {
          const { layerId, sublayerId, opacity } = payload
          if (Array.isArray(layerId)) {
            for (let index = 0; index < layerId.length; index++) {
              findLayerByIdAsync({
                layerId: layerId[index],
                sublayerId: sublayerId[index],
                map,
                zondy,
                callback: layer => {
                  if (layer) {
                    layer.opacity = opacity / 100
                  }
                }
              })
            }
          } else {
            findLayerByIdAsync({
              layerId,
              sublayerId,
              map,
              zondy,
              callback: layer => {
                if (layer) {
                  layer.opacity = opacity / 100
                }
              }
            })
          }
        }
      case EditMenuType.visible:
        return payload => {
          const { layerId, sublayerId } = payload
          if (Array.isArray(layerId)) {
            for (let index = 0; index < layerId.length; index++) {
              findLayerByIdAsync({
                layerId: layerId[index],
                sublayerId: sublayerId[index],
                map,
                zondy,
                callback: layer => {
                  if (layer) {
                    layer.visible = !layer.visible
                  }
                }
              })
            }
          } else {
            findLayerByIdAsync({
              layerId,
              sublayerId,
              map,
              zondy,
              callback: layer => {
                if (layer) {
                  layer.visible = !layer.visible
                }
              }
            })
          }
        }
      case EditMenuType.delete:
        return payload => {
          const { layerId, sublayerId } = payload
          findLayerByIdAsync({
            layerId,
            sublayerId,
            map,
            zondy,
            callback: layer => {
              if (layer) {
                map.remove(layer)
                state.treeData = _generateTreeData(map.layers)
              }
            }
          })
        }
      case EditMenuType.attribute:
        return payload => {
          state.showEditTabType = EidtTabType.layerAttribute
          state.layerId = payload.layerId
          state.sublayerId = payload.sublayerId
          state.layerType = payload.layerType
        }
      case EditMenuType.info:
        return payload => {
          state.showEditTabType = EidtTabType.layerInfo
          state.layerId = payload.layerId
          state.sublayerId = payload.sublayerId
          state.layerType = payload.layerType
        }
      case EditMenuType.labelStyle:
        return payload => {
          state.showEditTabType = EidtTabType.labelStyle
          state.layerId = payload.layerId
          state.sublayerId = payload.sublayerId
        }
      case EditMenuType.layerStyle:
        return payload => {
          state.showEditTabType = EidtTabType.layerStyle
          state.layerId = payload.layerId
          state.sublayerId = payload.sublayerId
          state.layerType = payload.layerType
        }
      case EditMenuType.layerRaise:
        return payload => {
          const { layerId, sublayerId } = payload
          findLayerByIdAsync({
            layerId,
            sublayerId,
            map,
            zondy,
            callback: layer => {
              if (layer) {
                const index = map.layers.indexOf(layer)
                map.reorder(layer, index + 1)
              }
            }
          })
        }
      case EditMenuType.layerLower:
        return payload => {
          const { layerId, sublayerId } = payload
          findLayerByIdAsync({
            layerId,
            sublayerId,
            map,
            zondy,
            callback: layer => {
              if (layer) {
                const index = map.layers.indexOf(layer)
                map.reorder(layer, index - 1)
              }
            }
          })
        }
      case EditMenuType.toTop:
        return payload => {
          const { layerId, sublayerId } = payload
          findLayerByIdAsync({
            layerId,
            sublayerId,
            map,
            zondy,
            callback: layer => {
              if (layer) {
                map.reorder(layer, map.layers.length + 1)
              }
            }
          })
        }
      case EditMenuType.toBottom:
        return payload => {
          const { layerId, sublayerId } = payload
          findLayerByIdAsync({
            layerId,
            sublayerId,
            map,
            zondy,
            callback: layer => {
              if (layer) {
                map.reorder(layer, 0)
              }
            }
          })
        }
      case EditMenuType.reorder:
        return payload => {
          const { layerId, sublayerId, index } = payload
          findLayerByIdAsync({
            layerId,
            sublayerId,
            map,
            zondy,
            callback: layer => {
              if (layer) {
                map.reorder(layer, index)
              }
            }
          })
        }
      default:
        return () => {}
    }
  }

  /**
   * 判断一个面板是否能显示
   * @private
   * @param {EidtTabType} showEditTabType 当前要显示的编辑面板类型
   * @param {EidtTabType} type 被比较的编辑面板类型，如果其值等于showEditTabType，则显示面板
   * @return {Boolean} 是否显示编辑面板
   * */
  const _showTab = (showEditTabType: EidtTabType, type: EidtTabType): boolean => {
    return showEditTabType === type
  }

  /**
   * 图层透明度改变事件，从图层配置中获取执行方法
   * @param {any} payload 回调事件对象
   */
  const _layerOpacityChanged = (payload: any) => {
    const action = getActionByType(
      state.layerOpertions[getLayerNameByType(payload.layerType, zondy)],
      EditMenuType.opacity
    )
    action(payload)
  }

  /**
   * 图层标题改变事件，从图层配置中获取执行方法
   * @param {any} payload 回调事件对象
   */
  const _layerTitleChanged = payload => {
    const action = getActionByType(
      state.layerOpertions[getLayerNameByType(payload.layerType, zondy)],
      EditMenuType.rename
    )
    action(payload)
  }

  /**
   * 图层顺序改变事件，未对外该操作，从默认配置中获取执行方法
   * @param {any} payload 回调事件对象
   * */
  const _layerIndexChanged = (payload: any) => {
    const action = _getActionByEditMenuType(EditMenuType.reorder)
    action(payload)
  }

  /**
   * 图层显隐发生变化的回调函数，从图层配置中获取执行方法
   * @private
   * @param {any} payload 返回的事件对象
   * */
  const _layerVisibleChanged = (payload: any) => {
    const action = getActionByType(
      state.layerOpertions[getLayerNameByType(payload.layerType, zondy)],
      EditMenuType.visible
    )
    action(payload)
  }

  // 关闭当前编辑的面板
  const _closePanel = () => {
    state.showEditTabType = EidtTabType.layerTree
  }

  /**
   * 搜索内容发生变化的回调函数
   * @param {any} payload 返回的事件对象
   * */
  const _searchChanged = (payload: any) => {
    const { searchValue } = payload
    const _treeData = []
    if (!searchValue) {
      state.treeData = _generateTreeData(map.layers)
    } else {
      state.treeData.forEach(treeItem => {
        if (treeItem.title.indexOf(searchValue) > -1) {
          _treeData.push(treeItem)
        }
      })
      state.treeData = _treeData
    }
  }

  // 状态数据
  const state = reactive({
    treeData: null,
    layerOpertions: null,
    showEditTabType: EidtTabType.layerTree,
    layerId: null,
    sublayerId: null,
    layerType: null,
    layerTreeHeight: props.layerTreeHeight
  })

  // 监听layerOpertions的变化
  watch(
    () => props.layerOpertions,
    () => {
      _init()
    }
  )

  // 组件未加载周期函数
  onBeforeMount(() => {
    _init()
  })

  return {
    ...toRefs(state),
    EidtTabType,
    _searchChanged,
    _layerIndexChanged,
    _layerVisibleChanged,
    _showTab,
    _closePanel,
    _layerOpacityChanged,
    _layerTitleChanged
  }
}
