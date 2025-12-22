import { reactive, toRefs, computed, watch } from 'vue'
import type { SetupContext } from 'vue'
import type { LayerInfoProps, LayerInfoEmits } from './types'
import { useView } from '@mapgis/webClient-vue3-common-hooks'
import { findLayerByIdAsync, getLayerName } from '@mapgis/webclient-vue3-common-utils'
import { LayerInfoShowType, LayerIndoShowTitle } from './types'
import { message } from '@mapgis/webclient-vue3-ui-utils'
import { LayerType, SubLayerType, defined } from '@mapgis/webclient-common'

export const useLayerInfo = (props: LayerInfoProps, emit: SetupContext<LayerInfoEmits>['emit'], layerSelectRef) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { map, zondy, viewState } = useView()

  // 状态数据
  const state = reactive({
    // 当前选中图层的id
    checkedLayerId: '',
    // 图层信息
    layerInfo: undefined,
    // 要显示的label类型的图层属性集合
    labelUIConfig: undefined,
    // 折叠面板UI配置
    collapseUIConfig: undefined
  })

  // 图层类型
  const layerTypes = [
    LayerType.ArcGISMapImage,
    LayerType.ArcGISTile,
    LayerType.ArcGISVectorTile,
    LayerType.IGSFeature,
    LayerType.GeoJSON,
    LayerType.IGSImage,
    LayerType.IGSImageTile,
    LayerType.IGSMapImage,
    LayerType.IGSTile,
    LayerType.IGSVectorTile,
    LayerType.WMTS,
    LayerType.WMS,
    LayerType.WFS,
    LayerType.webTile,
    LayerType.IGSScene,
    LayerType.M3DModelCache,
    LayerType.cesium3DTilesModelCache
  ]

  // 子图层类型
  const sublayerTypes = [
    SubLayerType.IGSMapImageSub,
    SubLayerType.IGSVectorTileSub,
    SubLayerType.IGSSceneSub,
    SubLayerType.IGSSceneSubMapRef,
    SubLayerType.IGSSceneSubM3DCache,
    SubLayerType.IGSSceneSubTerrian,
    SubLayerType.IGSSceneSubLabel,
    SubLayerType.ArcGISMapImageSub,
    SubLayerType.ArcGISVectorTileSub,
    SubLayerType.WMSSub
  ]

  // 瓦片lods表格列
  const tileInfoTableColumns = [
    {
      title: '级别',
      dataIndex: 'levelValue',
      key: 'levelValue',
      align: 'center'
    },
    {
      title: '分辨率',
      dataIndex: 'resolution',
      key: 'resolution',
      align: 'center'
    },
    {
      title: '比例尺',
      dataIndex: 'scale',
      key: 'scale',
      align: 'center'
    }
  ]

  // 请求头表格列
  const headersTableColumns = [
    {
      title: '名称',
      dataIndex: 'key',
      key: 'key',
      align: 'center'
    },
    {
      title: '值',
      dataIndex: 'value',
      key: 'value',
      align: 'center'
    }
  ]

  // 数组表格列
  const arrayColumns = [
    {
      title: '序号',
      dataIndex: 'index',
      key: 'index',
      align: 'center'
    },
    {
      title: '值',
      dataIndex: 'value',
      key: 'value',
      align: 'center'
    }
  ]

  // 颜色表格列
  const colormapColumns = [
    {
      title: '红',
      dataIndex: 'red',
      key: 'red',
      align: 'center'
    },
    {
      title: '绿',
      dataIndex: 'green',
      key: 'green',
      align: 'center'
    },
    {
      title: '蓝',
      dataIndex: 'blue',
      key: 'blue',
      align: 'center'
    },
    {
      title: '透明度',
      dataIndex: 'alpha',
      key: 'alpha',
      align: 'center'
    }
  ]

  // 是否显示图层选择框
  const showLayerSelect = computed(() => {
    if (props.layer) {
      return false
    }

    if (props.layerId && props.layerId !== '') {
      return false
    }

    return true
  })

  // 监听layerId、sublayerId和layer的变化
  watch(
    [() => props.layerId, () => props.sublayerId, () => props.layer],
    async () => {
      if (props.layer) {
        state.layerInfo = props.layer
      } else {
        state.layerInfo = await _findLayerById({
          layerId: props.layerId,
          sublayerId: props.sublayerId
        })
      }
      /*
       * fix(30546): Vue3图层管理组件，对接最新的图层capabilties属性
       * 修改说明: Vue3图层管理组件，对接最新的图层capabilties属性
       * 版权所有: 武汉中地数码科技有限公司
       * 修改人: 杨琨 2025-12-18
       */
      _init()
    },
    {
      immediate: true
    }
  )

  // 监听图层选择器选中图层的变化
  watch(
    () => state.checkedLayerId,
    () => {
      state.layerInfo = layerSelectRef.value.getSelectLayers()[0]
      _init()
    }
  )

  /**
   * @private
   * @description 根据图层Id获取图层对象
   * @param options.layerId 图层ID
   * @param options.sublayerId 子图层ID
   * @returns
   */
  function _findLayerById({ layerId, sublayerId }) {
    return new Promise(resolve => {
      findLayerByIdAsync({
        layerId,
        sublayerId,
        map,
        callback: result => {
          resolve(result)
        }
      })
    })
  }

  /**
   * @description 获取瓦片lods表格信息
   * @param tileInfo
   * @returns
   */
  function getTableDataSourceByTileInfo(tileInfo) {
    const dataSource = []
    if (tileInfo) {
      tileInfo.lods.forEach(lod => {
        dataSource.push({
          levelValue: lod.levelValue,
          resolution: lod.resolution,
          scale: lod.scale
        })
      })
    }
    return dataSource
  }

  /**
   * @description 获取请求头表格信息
   * @param headers
   * @returns
   */
  function getTableDataSourceByHeaders(headers) {
    const dataSource = []
    Object.keys(headers).forEach(key => {
      dataSource.push({
        key,
        value: headers[key]
      })
    })
    return dataSource
  }

  /**
   * @description 获取数组表格信息
   * @param values
   * @returns
   */
  function getTableDataSourceByArray(values) {
    values = values || []
    const dataSource = []
    values.forEach((value, index) => {
      dataSource.push({
        index,
        value
      })
    })
    return dataSource
  }

  /**
   * @description 获取颜色表格信息
   * @param colormap
   * @returns
   */
  function getTableDataSourceByColormap(colormap) {
    const dataSource = []
    colormap.forEach(color => {
      dataSource.push({
        red: color.red,
        green: color.green,
        blue: color.blue,
        alpha: color.alpha
      })
    })
    return dataSource
  }

  /**
   * @description 复制
   * @param value
   */
  async function copyValue(value) {
    try {
      let textToCopy

      // 如果 value 是字符串，则直接复制，不使用 JSON.stringify
      if (typeof value === 'string') {
        textToCopy = value
      } else {
        // 如果是对象或其他类型，则使用 JSON.stringify
        textToCopy = JSON.stringify(value)
      }

      /*
       * fix(30554):【图层管理】查看场景服务属性时，可复制服务基地址，失败
       * 修改说明: 仅当navigator.clipboard存在，且当前环境是安全上下文时，使用navigator.clipboard方法，否则降级到传统方法
       * 版权所有: 武汉中地数码科技有限公司
       * 修改人: 杨琨 2025-12-22
       */
      // 仅当navigator.clipboard存在，且当前环境是安全上下文时，使用navigator.clipboard方法
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(textToCopy)
      }
      // 否则降级到传统方法
      else {
        _legacyCopyTextToClipboard(textToCopy)
      }
      message.success('内容已复制到剪切板中')
    } catch (err) {
      message.error('复制失败！')
    }
  }

  /**
   * @description 获取地理坐标系类型
   * @param spatialReference
   */
  function getSpatialReferenceType(spatialReference) {
    const newSpatialReference = new zondy.SpatialReference(spatialReference)
    return newSpatialReference.isGeographic ? '地理坐标系' : '投影坐标系'
  }

  /**
   * @description 获取高程模式类型
   * @param mode
   */
  function getElevationInfoMode(mode) {
    const ElevationMode = zondy.enum.ElevationMode
    switch (mode) {
      case ElevationMode.OnTheGround:
      default:
        return '贴地形表面'
      case ElevationMode.RelativeToGround:
        return '相对于地形表面'
      case ElevationMode.AbsoluteHeight:
        return '绝对高度'
      case ElevationMode.RelativeToScene:
        return '相对于场景'
      case ElevationMode.OnTheScene:
        return '贴场景表面'
    }
  }

  /**
   * @description 获取高程信息单位
   * @param mode
   */
  function getElevationInfoUnit(unit) {
    const LengthUnit = zondy.enum.LengthUnit
    switch (unit) {
      case LengthUnit.meter:
      default:
        return '米'
      case LengthUnit.kilometer:
        return '千米'
      case LengthUnit.mile:
        return '英里'
    }
  }

  /**
   * @description 获取Label项的值
   * @param config Label的UI配置
   * @param value UI配置字段对应的layerInfo里的值
   * @param layerInfo
   * @returns
   */
  function getLabelTitle(config, value, layerInfo) {
    if (config.formatFunction) {
      return config.formatFunction(value, layerInfo)
    }
    return value
  }

  // 初始化
  function _init() {
    if (state.layerInfo) {
      state.labelUIConfig = _getLabelUIConfig(state.layerInfo.capabilities)
      state.collapseUIConfig = _getCollapseUIConfig(state.layerInfo.capabilities)
    }
  }

  /**
   * 根据传入的能力配置对象，筛选并组织适用于标签显示的图层属性。
   *
   * 此函数会遍历 capability 对象中的客户端（client和server）和引擎（engine）分类，
   * 并根据字段的 valueType 判断是否适合以文本形式展示。
   * 同时处理一些特殊字段，将其强制视为字符串类型进行展示。
   *
   * @private
   * @param {Object} capability 包含不同客户端和引擎下图层能力配置的对象
   * @returns {Object} 返回一个结构与 capability 类似的对象，但仅包含符合标签显示条件的属性项
   */
  function _getLabelCapability(capability) {
    // 要显示的label类型的图层属性集合
    const labelCapability = {
      client: {
        cesium: [],
        leaflet: [],
        mapboxgl: []
      },
      server: {
        cesium: [],
        leaflet: [],
        mapboxgl: []
      }
    }

    // 生成labelCapability
    Object.keys(capability).forEach(clientType => {
      const capabilityCollection = capability[clientType]
      Object.keys(capabilityCollection).forEach(engineType => {
        const engineCapability = capabilityCollection[engineType]
        Object.keys(engineCapability).forEach(valueIndex => {
          const valueName = engineCapability[valueIndex].name
          const valueCapabnility = engineCapability[valueIndex]
          // 基本类型包括Boolean、String以及Number
          // 过滤字段名的值类型是基本类型的字段，按照文本显示
          if (
            valueCapabnility.valueType.indexOf('Boolean') > -1 ||
            valueCapabnility.valueType.indexOf('String') > -1 ||
            valueCapabnility.valueType.indexOf('Number') > -1
          ) {
            // 基本类型中如果字段名不是以下类型的，才按照文本来显示
            if (valueName !== 'tokenKey' && valueName !== 'tokenValue' && valueName !== 'tokenAttachType') {
              labelCapability[clientType][engineType].push(valueCapabnility)
            }
          }
          // 下列字段名的值类型虽然不是基本类型，仍按照基本类型显示
          else if (
            valueName === 'activeScene' ||
            valueName === 'clippingArea' ||
            valueName === 'rasterFunction' ||
            valueName === 'activeLayer' ||
            valueName === 'originPoint'
          ) {
            valueCapabnility.valueType = 'String'
            labelCapability[clientType][engineType].push(valueCapabnility)
          }
        })
      })
    })

    return labelCapability
  }

  /**
   * 根据传入的 capability 对象生成图层信息展示配置对象。
   *
   * @param {Object} capability 包含不同客户端和引擎下图层能力配置的对象
   * @returns {Object} 返回一个以属性名为键，UI 配置为值的对象，供界面展示使用
   */
  function _getLabelUIConfig(capability) {
    const labelCapability = _getLabelCapability(capability)
    const labelUIConfig = {}

    const showCopyIconLabels = ['url', 'gdbp']

    // 根据图层属性的类型和名称生成配置文件
    Object.keys(labelCapability).forEach(clientType => {
      labelCapability[clientType][viewState.engine].forEach(item => {
        if (
          item.valueType.indexOf('String') > -1 ||
          item.valueType.indexOf('Boolean') > -1 ||
          item.valueType.indexOf('Number') > -1
        ) {
          const config = {
            // 要显示属性的名称
            label: LayerIndoShowTitle[item.name] || item.description || item.name,
            // 显示类型
            type: LayerInfoShowType.label,
            // 如果有面板，则决定面板是否显示
            visible: false,
            // 是否显示复制按钮
            showCopyIcon: showCopyIconLabels.indexOf(item.name) > -1,
            // 对文本进行处理，以满足显示要求，可选项
            formatFunction: undefined
          }
          switch (item.name) {
            case 'type':
              config.formatFunction = (value: string) => {
                return getLayerName(value)
              }
              break
            case 'visible':
              config.formatFunction = (value: boolean) => {
                return value ? '显示' : '隐藏'
              }
              break
            case 'minScale':
            case 'maxScale':
              config.formatFunction = (value: number) => {
                return '1:' + value
              }
              break
            case 'activeScene':
              config.formatFunction = (activeScene: any) => {
                return activeScene.sceneName
              }
              break
            case 'clippingArea':
              config.formatFunction = (clippingArea: boolean) => {
                return clippingArea ? '已启用' : '未启用'
              }
              break
            case 'renderMode':
              config.formatFunction = (renderMode: string) => {
                switch (renderMode) {
                  case 'tile':
                  default:
                    return '瓦片平铺'
                  case 'image':
                    return '出一张图'
                  case 'client':
                    return '客户端渲染'
                  case 'server':
                    return '服务端渲染'
                }
              }
              break
            case 'renderMode':
              config.formatFunction = (isAntialiasing: boolean) => {
                return isAntialiasing ? '已启用' : '未启用'
              }
              break
            case 'replaceStyleURL':
              config.formatFunction = (replaceStyleURL: boolean) => {
                return replaceStyleURL ? '已启用' : '未启用'
              }
              break
            case 'interpolation':
              config.formatFunction = (interpolation: string) => {
                const RasterInterpolationType = zondy.enum.RasterInterpolationType
                switch (interpolation) {
                  case RasterInterpolationType.nearestNeighbor:
                  default:
                    return '最近邻插值'
                  case RasterInterpolationType.bilinearInterpolation:
                    return '双线性插值'
                }
              }
              break
            case 'rasterFunction':
              config.formatFunction = (rasterFunction: Function) => {
                return rasterFunction ? '已启用' : '未启用'
              }
              break
            case 'tileSliceType':
              config.formatFunction = (tileSliceType: string) => {
                const TileSliceType = zondy.enum.TileSliceType
                switch (tileSliceType) {
                  case TileSliceType.wmts:
                  default:
                    return 'WMTS方式'
                  case TileSliceType.tms:
                    return 'TMS方式'
                }
              }
              break
            case 'activeLayer':
              config.formatFunction = (activeLayer: any) => {
                return activeLayer.title
              }
              break
            case 'supportArc3':
              config.formatFunction = (supportArc3: boolean) => {
                return supportArc3 ? '已启用' : '未启用'
              }
              break
            case 'originPoint':
              config.formatFunction = (originPoint: any) => {
                return '[ ' + originPoint.coordinates[0] + ' , ' + originPoint.coordinates[0] + ' ]'
              }
              break
            case 'imageFormat':
              config.formatFunction = (format: string) => {
                return format.toUpperCase()
              }
              break
            case 'imageWidth':
              config.formatFunction = (width: string, layerInfo: any) => {
                return width + ' , ' + layerInfo.imageHeight
              }
              break
            case 'imageMaxWidth':
              config.formatFunction = (width: string, layerInfo: any) => {
                return width + ' , ' + layerInfo.imageMaxHeight
              }
              break
            case 'imageTransparency':
              config.formatFunction = (imageTransparency: boolean) => {
                return imageTransparency ? '透明' : '不透明'
              }
              break
            case 'imageTransparency':
              config.formatFunction = (requestVertexNormals: boolean) => {
                return requestVertexNormals ? '已启用' : '未启用'
              }
              break
          }
          labelUIConfig[item.name] = config
        }
      })
    })

    return labelUIConfig
  }

  /**
   * 根据传入的 capability 对象生成图层信息折叠面板配置对象。
   *
   * @param {Object} capability 包含不同客户端和引擎下图层能力配置的对象
   * @returns {Object} 返回一个以属性名为键，UI 配置为值的对象，供界面展示使用
   */
  function _getCollapseUIConfig(capability) {
    // 有一些UI显示面板，例如是多个图层属性的组合或者需要特殊处理显示的，需要预先定义好
    const collapseUIConfig = {
      tokenValue: {
        // 要显示属性的名称
        label: LayerIndoShowTitle.token,
        // 显示类型
        type: LayerInfoShowType.token,
        // 如果有面板，则决定面板是否显示
        visible: false
      },
      headers: {
        // 要显示属性的名称
        label: LayerIndoShowTitle.headers,
        // 显示类型
        type: LayerInfoShowType.headers,
        // 如果有面板，则决定面板是否显示
        visible: false
      },
      subDomains: {
        // 要显示属性的名称
        label: LayerIndoShowTitle.subDomains,
        // 显示类型
        type: LayerInfoShowType.subDomains
      },
      bandIds: {
        // 要显示属性的名称
        label: LayerIndoShowTitle.bandIds,
        // 显示类型
        type: LayerInfoShowType.bandIds
      },
      serviceRasterInfo: {
        // 要显示属性的名称
        label: LayerIndoShowTitle.serviceRasterInfo,
        // 显示类型
        type: LayerInfoShowType.serviceRasterInfo
      }
    }
    // 根据capability的类型生成UI配置
    Object.keys(capability).forEach(clientType => {
      capability[clientType][viewState.engine].forEach(item => {
        switch (item.valueType) {
          case 'ElevationInfo':
            collapseUIConfig['elevationInfo'] = {
              // 要显示属性的名称
              label: LayerIndoShowTitle.elevationInfo,
              // 显示类型
              type: LayerInfoShowType.elevationInfo,
              // 对文本进行处理，以满足显示要求，可选项
              formatFunction: (value: number) => {
                return '1:' + value
              },
              // 如果有面板，则决定面板是否显示
              visible: false
            }
            break
          case 'SpatialReference':
            collapseUIConfig['spatialReference'] = {
              // 要显示属性的名称
              label: LayerIndoShowTitle.spatialReference,
              // 显示类型
              type: LayerInfoShowType.spatialReference,
              // 如果有面板，则决定面板是否显示
              visible: false
            }
            break
          case 'Extent':
            collapseUIConfig['extent'] = {
              // 要显示属性的名称
              label: LayerIndoShowTitle.extent,
              // 显示类型
              type: LayerInfoShowType.extent
            }
            break
          case 'TileInfo':
            collapseUIConfig['tileInfo'] = {
              // 要显示属性的名称
              label: LayerIndoShowTitle.tileInfo,
              // 显示类型
              type: LayerInfoShowType.tileInfo,
              // 如果有面板，则决定面板是否显示
              visible: false
            }
            break
        }
      })
    })

    return collapseUIConfig
  }

  /**
   * 使用传统方法复制文本到剪贴板
   * @param {String} text 要复制的文本
   */
  function _legacyCopyTextToClipboard(text) {
    const textArea = document.createElement('textarea')
    textArea.value = text

    // 避免滚动到底部
    textArea.style.top = '0'
    textArea.style.left = '0'
    textArea.style.position = 'fixed'
    textArea.style.opacity = '0'

    document.body.appendChild(textArea)
    textArea.focus()
    textArea.select()

    // 复制内容到剪贴板
    document.execCommand('copy')
    document.body.removeChild(textArea)
  }

  return {
    ...toRefs(state),
    // 下面是计算属性
    showLayerSelect,
    // 下面是普通数据
    defined,
    layerTypes,
    sublayerTypes,
    tileInfoTableColumns,
    headersTableColumns,
    arrayColumns,
    colormapColumns,
    // 下面是方法
    getTableDataSourceByTileInfo,
    getTableDataSourceByHeaders,
    getTableDataSourceByArray,
    getTableDataSourceByColormap,
    copyValue,
    getSpatialReferenceType,
    getElevationInfoMode,
    getElevationInfoUnit,
    getLabelTitle
  }
}
