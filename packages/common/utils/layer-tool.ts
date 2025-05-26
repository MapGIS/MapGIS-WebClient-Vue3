/**
 * 根据图层ID获取common图层对象
 * @param {Object} options 查询参数
 * @param {String} [options.layerID] 图层ID
 * @param {String} [options.parentLayerID] 父图层ID
 * @param {any} [options.map] 图层管理容器
 * @return {any} common图层对象
 */
export const findLayerById = (options: { layerID?: string; parentLayerID?: string; map?: any }): any => {
  options = options || {}

  const { layerID, parentLayerID, map } = options
  let layer = null

  // 1 父图层存在，先获取父图层，父图层存在再获取子图层
  if (parentLayerID) {
    const parentLayer = map.findLayerById(parentLayerID)
    if (parentLayer) {
      layer = parentLayer.findSublayerById(layerID)
    }
  }
  // 2 父图层不存在，直接获取图层
  else {
    layer = map.findLayerById(layerID)
  }

  return layer
}

/**
 * 获取InnerLayer对象，异步方法，一定可以在callback回调中拿到innerLayer
 * @param {Object} options 查询参数
 * @param {String} [options.layerID] 图层ID
 * @param {String} [options.parentLayerID] 父图层ID
 * @param {any} [options.view] 场景/地图视图对象
 * @param {any} [options.callback] 查询到innerLayer后执行的回调函数
 */
export const getInnerLayerAsync = (options: {
  layerID?: string
  parentLayerID?: string
  view?: any
  callback?: any
}) => {
  const { layerID, parentLayerID, callback, view } = options
  const { map } = view
  let innerLayer = null

  // 1 获取common图层对象，再callback中返回图层对象
  const layer = findLayerById({
    parentLayerID,
    layerID,
    map
  })

  // 2 图层ID存在，开始获取图层ID
  if (layerID) {
    // 2.1 根据图层ID获取innerLayer，再执行getInnerLayer时，图层视图创建完毕事件有可能没有触发，innerLayer没有创建完毕
    if (parentLayerID) {
      innerLayer = view.getInnerLayer(parentLayerID, layerID)
    } else {
      innerLayer = view.getInnerLayer(layerID)
    }
    // 2.2 innerLayer没有创建完毕
    if (!innerLayer) {
      // 注册 layerview-created事件来监听innerLayer是否加载完毕
      const layerViewCreated = (result: {
        layerView: {
          innerLayer: any
          layer: { id: string }
        }
      }) => {
        if (parentLayerID) {
          if (result.layerView.layer.id === parentLayerID) {
            innerLayer = view.getInnerLayer(parentLayerID, layerID)
            view.off('layerview-created', layerViewCreated)
            callback({
              innerLayer,
              layer
            })
          }
        } else if (result.layerView.layer.id === layerID) {
          view.off('layerview-created', layerViewCreated)
          callback({
            innerLayer: result.layerView.innerLayer,
            layer
          })
        }
      }
      view.on('layerview-created', layerViewCreated)
    }
    // 2.2 innerLayer创建完毕
    else {
      callback({
        innerLayer,
        layer
      })
    }
  }
}
