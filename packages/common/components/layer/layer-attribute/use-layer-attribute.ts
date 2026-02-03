import { computed, reactive, toRefs, watch } from 'vue'
import type { SetupContext } from 'vue'
import type { LayerAttributeProps, LayerAttributeEmits } from './types'
import { LayerAttributeTitle, LayerAttributeType } from './types'
import { useView } from '@mapgis/webClient-vue3-common-hooks'
import { findLayerByIdAsync } from '@mapgis/webclient-vue3-common-utils'
import { LayerType, SubLayerType, LengthUnit, ElevationMode } from '@mapgis/webclient-common'

interface UIConfigItem {
  label: string
  type: string
  field?: string
  [key: string]: any
}

interface UIConfig {
  [key: string]: UIConfigItem
}

export const useLayerAttribute = (
  props: LayerAttributeProps,
  emit: SetupContext<LayerAttributeEmits>['emit'],
  layerSelectRef
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { map, zondy, viewState } = useView()

  // 状态数据
  const state = reactive({
    // 图层信息,这里先定义为undefined，不然_init方法中报类型错误
    layerInfo: undefined,
    // 模型设置图层标题对
    layerTitlePair: { title: '', tip: '' },
    // 子域名数据源
    subDomainsDataSource: [],
    // 波段号数据源
    bandIdsDataSource: [],
    // lods数据源
    lodsDataSource: [],
    // 请求头数据源
    headersDataSource: [],
    // 返回字段数据源
    outFieldsDataSource: [],
    // 扩展属性(非引擎)数据源
    extendPropsDataSource: [],
    // 扩展属性(引擎)数据源
    extensionOptionsDataSource: [],
    // 当前选中图层的id
    checkedLayerId: '',
    // 图层显示级数范围
    showLevelRange: [0, 22],
    // 文本类型的配置
    labelUIConfig: {} as UIConfig,
    // 布尔类型的配置
    booleanUIConfig: {} as UIConfig,
    // 下拉框类型的配置
    selectUIConfig: {} as UIConfig,
    // 当前激活图层的配置
    activeLayerUIConfig: {} as UIConfig,
    // 透明度类型的配置
    opacityUIConfig: {} as UIConfig,
    // 折叠面板类型的配置
    collapseUIConfig: {} as UIConfig
  })

  // 这里必须赋值，不然ui渲染报错
  state.layerInfo = {}

  let layer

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
    LayerType.WMS,
    LayerType.WMTS,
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

  // 长度单位选择项
  const lengthUnitOptions = [
    {
      key: '千米',
      value: LengthUnit.kilometer
    },
    {
      key: '英里',
      value: LengthUnit.mile
    },
    {
      key: '米',
      value: LengthUnit.meter
    }
  ]

  // 高层模式选择项
  const elevationInfoModeOptions = [
    {
      key: '贴地形表面',
      value: ElevationMode.OnTheGround
    },
    {
      key: '相对于地形表面',
      value: ElevationMode.RelativeToGround
    },
    {
      key: '相对于场景',
      value: ElevationMode.RelativeToScene
    },
    {
      key: '贴场景表面',
      value: ElevationMode.OnTheScene
    },
    {
      key: '绝对高度',
      value: ElevationMode.AbsoluteHeight
    }
  ]

  // 瓦片显示模式择项
  // todo: Common@17.7.26库的tileDisplayStrategy枚举未导出，导出后此处value值使用枚举替代
  const tileDisplayStrategyOptions = [
    {
      key: '超出层级后拉伸',
      value: 'stretch'
    },
    {
      key: '超出层级后隐藏',
      value: 'hide'
    }
  ]

  // 瓦片显示模式中的lods表格列
  const tileDisplaLodsColumns = [
    {
      title: '层级',
      dataIndex: 'index',
      width: '25%',
      key: 'index'
    },
    {
      title: '层级值',
      dataIndex: 'levelValue',
      width: '25%',
      key: 'levelValue'
    },
    {
      title: '比例尺',
      dataIndex: 'scale',
      width: '50%',
      key: 'scale'
    }
  ]

  // 子域名表格列
  const subDomainColumns = [
    {
      title: '序号',
      dataIndex: 'index',
      key: 'index',
      align: 'center',
      width: '20%'
    },
    {
      title: '子域名',
      dataIndex: 'subDomain',
      key: 'subDomain',
      align: 'center',
      width: '60%'
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      align: 'center',
      width: '20%'
    }
  ]

  // 波段号表格列
  const bandIdsColumns = [
    {
      title: '序号',
      dataIndex: 'index',
      key: 'index',
      align: 'center',
      width: '20%'
    },
    {
      title: '波段号',
      dataIndex: 'bandId',
      key: 'bandId',
      align: 'center',
      width: '60%'
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      align: 'center',
      width: '20%'
    }
  ]

  // lods表格列
  const lodsColumns = [
    {
      title: '层级',
      dataIndex: 'levelValue',
      key: 'levelValue',
      align: 'center',
      width: '20%'
    },
    {
      title: '分辨率',
      dataIndex: 'resolution',
      key: 'resolution',
      align: 'center',
      width: '60%'
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      align: 'center',
      width: '20%'
    }
  ]

  // 请求头表格列
  const headersColumns = [
    {
      title: '名称',
      dataIndex: 'name',
      key: 'name',
      align: 'center',
      width: '40%'
    },
    {
      title: '值',
      dataIndex: 'value',
      key: 'value',
      align: 'center',
      width: '40%'
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      align: 'center',
      width: '20%'
    }
  ]

  // 返回字段表格列
  const outFieldsColumns = [
    {
      title: '返回字段名',
      dataIndex: 'field',
      key: 'field',
      align: 'center',
      width: '80%'
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      align: 'center',
      width: '20%'
    }
  ]

  // 扩展属性(非引擎)表格列
  const extendPropsColumns = [
    {
      title: '属性名',
      dataIndex: 'name',
      key: 'name',
      align: 'center',
      width: '40%'
    },
    {
      title: '属性值',
      dataIndex: 'value',
      key: 'value',
      align: 'center',
      width: '40%'
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      align: 'center',
      width: '20%'
    }
  ]

  // 扩展属性(引擎)表格列
  const extensionOptionsColumns = [
    {
      title: '属性名',
      dataIndex: 'name',
      key: 'name',
      align: 'center',
      width: '40%'
    },
    {
      title: '属性值',
      dataIndex: 'value',
      key: 'value',
      align: 'center',
      width: '40%'
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      align: 'center',
      width: '20%'
    }
  ]

  // 默认下拉框类型的配置
  const defaultSelectUIConfig = {
    httpMethod: {
      // 要显示属性的名称
      label: LayerAttributeTitle.httpMethod,
      // 显示类型
      type: LayerAttributeType.select,
      // 要显示的字段名
      field: 'httpMethod',
      // 对下拉框内容进行处理，以满足显示要求
      formatFunction: () => {
        const FetchMethod = zondy.enum.FetchMethod
        return [
          {
            key: 'GET请求',
            value: FetchMethod.get
          },
          {
            key: 'POST请求',
            value: FetchMethod.post
          }
        ]
      }
    },
    renderMode: {
      // 要显示属性的名称
      label: LayerAttributeTitle.renderMode,
      // 显示类型
      type: LayerAttributeType.select,
      // 要显示的字段名
      field: 'renderMode',
      // 对下拉框内容进行处理，以满足显示要求
      formatFunction: (layerType: string) => {
        const LayerType = zondy.enum.LayerType
        if (layerType === LayerType.igsImage) {
          return [
            {
              key: '客户端渲染',
              value: 'client'
            },
            {
              key: '服务端渲染',
              value: 'server'
            }
          ]
        } else {
          return [
            {
              key: '出一张图',
              value: 'image'
            },
            {
              key: '瓦片平铺',
              value: 'tile'
            }
          ]
        }
      }
    },
    imageFormat: {
      // 要显示属性的名称
      label: LayerAttributeTitle.imageFormat,
      // 显示类型
      type: LayerAttributeType.select,
      // 要显示的字段名
      field: 'imageFormat',
      // 对下拉框内容进行处理，以满足显示要求
      formatFunction: () => {
        return pictureFormatOptions.value
      }
    },
    tileSliceType: {
      // 要显示属性的名称
      label: LayerAttributeTitle.tileSliceType,
      // 显示类型
      type: LayerAttributeType.select,
      // 要显示的字段名
      field: 'tileSliceType',
      // 对下拉框内容进行处理，以满足显示要求
      formatFunction: () => {
        return [
          {
            key: 'WMTS方式',
            value: 'wmts'
          },
          {
            key: 'TMS方式',
            value: 'tms'
          }
        ]
      }
    },
    tileMatrixSetId: {
      // 要显示属性的名称
      label: LayerAttributeTitle.tileMatrixSetId,
      // 显示类型
      type: LayerAttributeType.select,
      // 要显示的字段名
      field: 'tileMatrixSetId',
      // 要获取数据的字段名
      dateField: 'tileMatrixSets',
      // 对下拉框内容进行处理，以满足显示要求
      formatFunction: tileMatrixSets => {
        const _tileMatrixSetIds = []
        if (tileMatrixSets) {
          tileMatrixSets.forEach(tileMatrixSet => {
            _tileMatrixSetIds.push({
              key: tileMatrixSet.id,
              value: tileMatrixSet.id
            })
          })
        }
        return _tileMatrixSetIds
      }
    },
    interpolation: {
      // 要显示属性的名称
      label: LayerAttributeTitle.interpolation,
      // 显示类型
      type: LayerAttributeType.select,
      // 要显示的字段名
      field: 'interpolation',
      // 对下拉框内容进行处理，以满足显示要求
      // todo: 更新RasterInterpolationType枚举
      formatFunction: () => {
        // const RasterInterpolationType = zondy.enum.RasterInterpolationType
        return [
          {
            key: '最近邻插值',
            value: 'NearestNeighbor'
          },
          {
            key: '双线性插值',
            value: 'BilinearInterpolation'
          }
        ]
      }
    }
  }

  // 默认当前激活图层的配置
  const defaultActiveLayerUIConfig = {
    activeLayer: {
      // 要显示属性的名称
      label: LayerAttributeTitle.activeLayer,
      // 显示类型
      type: LayerAttributeType.activeLayer,
      // 对下拉框内容进行处理，以满足显示要求
      formatFunction: layerInfo => {
        const _selectValues = []
        layerInfo.sublayers.forEach(sublayer => {
          _selectValues.push({
            key: sublayer.title,
            value: sublayer.title
          })
        })
        return _selectValues
      }
    }
  }

  // 默认透明度类型的配置
  const defaultOpacityUIConfig = {
    opacity: {
      // 要显示属性的名称
      label: LayerAttributeTitle.opacity,
      // 显示类型
      type: LayerAttributeType.opacity
    }
  }

  // 默认折叠面板类型的配置collapse
  const defaultCollapseUIConfig = {
    scale: {
      // 要显示属性的名称
      label: LayerAttributeTitle.scale,
      // 显示类型
      type: LayerAttributeType.scale
    },
    token: {
      // 要显示属性的名称
      label: LayerAttributeTitle.token,
      // 显示类型
      type: LayerAttributeType.token
    },
    headers: {
      // 要显示属性的名称
      label: LayerAttributeTitle.headers,
      // 显示类型
      type: LayerAttributeType.headers
    },
    outFields: {
      // 要显示属性的名称
      label: LayerAttributeTitle.outFields,
      // 显示类型
      type: LayerAttributeType.outFields
    },
    elevationInfo: {
      // 要显示属性的名称
      label: LayerAttributeTitle.elevationInfo,
      // 显示类型
      type: LayerAttributeType.elevationInfo
    },
    imageSize: {
      // 要显示属性的名称
      label: LayerAttributeTitle.imageSize,
      // 显示类型
      type: LayerAttributeType.imageSize
    },
    imageMaxSize: {
      // 要显示属性的名称
      label: LayerAttributeTitle.imageMaxSize,
      // 显示类型
      type: LayerAttributeType.imageMaxSize
    },
    extent: {
      // 要显示属性的名称
      label: LayerAttributeTitle.extent,
      // 显示类型
      type: LayerAttributeType.extent
    },
    tileDisplayStrategy: {
      // 要显示属性的名称
      label: LayerAttributeTitle.tileDisplayStrategy,
      // 显示类型
      type: LayerAttributeType.tileDisplayStrategy
    },
    tileInfo: {
      // 要显示属性的名称
      label: LayerAttributeTitle.tileInfo,
      // 显示类型
      type: LayerAttributeType.tileInfo
    },
    subDomains: {
      // 要显示属性的名称
      label: LayerAttributeTitle.subDomains,
      // 显示类型
      type: LayerAttributeType.subDomains
    },
    bandIds: {
      // 要显示属性的名称
      label: LayerAttributeTitle.bandIds,
      // 显示类型
      type: LayerAttributeType.bandIds
    },
    replaceStyleURL: {
      // 要显示属性的名称
      label: LayerAttributeTitle.replaceStyleURL,
      // 显示类型
      type: LayerAttributeType.replaceStyleURL
    },
    extendProps: {
      // 要显示属性的名称
      label: LayerAttributeTitle.extendProps,
      // 显示类型
      type: LayerAttributeType.extendProps
    },
    extensionOptions: {
      // 要显示属性的名称
      label: LayerAttributeTitle.extensionOptions,
      // 显示类型
      type: LayerAttributeType.extensionOptions
    }
  }

  /**
   * 跟据图层的capabilities属性获取UI显示配置
   * @param {Object} options 必要参数
   * @param {Object} [options.capability] 包含不同客户端和引擎下图层能力配置的对象
   * @param {LayerAttributeType} [options.type] vue3组件中的图层属性类型
   * @param {any}[options.defaultUIConfig] 默认UI配置对象
   * @param {Array}[options.excludeConfigs] 要排除的UI配置对象数组，仅当type取值为label或boolean时生效
   * @return {any} UI显示配置
   */
  function _getUIConfig(options) {
    const { capability = {}, type, defaultUIConfig = {}, excludeConfigs = [] } = options
    const UIConfig = {}
    Object.keys(capability).forEach(clientType => {
      const engineCapability = capability[clientType][viewState.engine]
      if (engineCapability) {
        engineCapability.forEach(item => {
          // 仅显示可写的属性UI
          if (item.name === 'tileMatrixSetId') {
            item.writable = true
          }
          if (item.writable) {
            let config = null
            // 当属性类型为字符串或者布尔类型时，使用label或者boolean类型的UI显示
            if (
              (item.valueType === 'String' && type === 'label') ||
              (item.valueType === 'Boolean' && type === 'boolean')
            ) {
              // 如果属性在排除配置中存在，则使用排除配置中的UI显示，否则使用label或boolean类型的UI显示
              let isInExcludeConfig = false
              for (let index = 0; index < excludeConfigs.length; index++) {
                if (excludeConfigs[index][item.name]) {
                  isInExcludeConfig = true
                }
              }
              if (!isInExcludeConfig) {
                config = {
                  // 要显示属性的名称
                  label: LayerAttributeTitle[item.name] || item.description || item.name,
                  // 显示类型
                  type: LayerAttributeType[type],
                  // 要显示的字段名
                  field: item.name,
                  // 数据处理函数
                  formatFunction: null
                }

                if (item.name === 'fillClip') {
                  config.description =
                    '该功能要求模型缓存中每个图元(Primitive)都是封闭的几何体，且构成该几何体的面的法线指向一致'
                }
              }
            }
            // 当属性类型为其他类型时，读取默认UI配置进行显示
            else if (defaultUIConfig[item.name]) {
              config = defaultUIConfig[item.name]
            }
            if (config) {
              UIConfig[item.name] = config
            }
          }
        })
      }
    })
    return UIConfig
  }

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

  // 是否显示透明度设置
  const showOpacity = computed(() => {
    /*
     * fix:子图层透明度设置无效
     * 问题原因：动态出图图层子图层透明度无法设置，接口上不支持
     * 修改说明: 动态出图图层子图层隐藏透明度设置，即IGS地图服务子图层、ArcGIS地图服务子图层、WMS服务子图层隐藏透明度设置
     * 版权所有: 武汉中地数码科技有限公司
     * 修改人: 龚跃健 2025-12-08
     */
    if (
      state.layerInfo &&
      state.layerInfo.type &&
      [SubLayerType.IGSMapImageSub, SubLayerType.ArcGISMapImageSub, SubLayerType.WMSSub].includes(state.layerInfo.type)
    ) {
      return false
    }

    return true
  })

  /*
   * fix(30761): 【图层管理】图层管理-图层属性-图片格式切换到svg报错
   * 修改说明: 图片格式数组从图层元信息中获取
   * 版权所有: 武汉中地数码科技有限公司
   * 修改人: 杨琨 2025-12-30
   */
  // 图片格式选项
  const pictureFormatOptions = computed(() => {
    const imageFormats = []
    if (state.layerInfo && state.layerInfo.imageFormats) {
      switch (state.layerInfo.type) {
        case LayerType.IGSMapImage:
        case LayerType.ArcGISMapImage:
        case LayerType.WMS:
        case SubLayerType.WMTSSub:
          state.layerInfo.imageFormats.forEach(imageFormat => {
            imageFormats.push({
              key: imageFormat.toUpperCase(),
              value: imageFormat.toLowerCase()
            })
          })
          break
        case LayerType.IGSTile:
        default:
          imageFormats.push({
            key: 'PNG',
            value: 'png'
          })
          break
      }
    }
    return imageFormats
  })

  // 监听layerId、sublayerId和layer的变化
  watch(
    [() => props.layerId, () => props.sublayerId, () => props.layer],
    async () => {
      if (props.layer) {
        layer = props.layer
      } else {
        layer = await _findLayerById({
          layerId: props.layerId,
          sublayerId: props.sublayerId
        })
      }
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
      layer = layerSelectRef.value.getSelectLayers()[0]
      _init()
    }
  )

  /**
   * @description 修改图层属性
   * @param field 图层属性名
   */
  function changeLayerAttribute(field) {
    if (layer) {
      layer[field] = state.layerInfo[field]
    }
  }

  /**
   * @description 修改高程模式信息
   */
  function changeElevationInfo() {
    if (layer) {
      layer.elevationInfo = new zondy.ElevationInfo(state.layerInfo.elevationInfo)
    }
  }

  /**
   * @description 修改范围
   */
  function changeExtent() {
    if (layer) {
      layer.extent = new zondy.geometry.Extent(state.layerInfo.extent)
    }
  }

  /**
   * @description 修改子域名
   */
  function changeSubDomains() {
    if (layer) {
      const _subDomains = []
      state.subDomainsDataSource.forEach(value => {
        _subDomains.push(value)
      })
      layer.subDomains = _subDomains
    }
  }

  /**
   * @description 添加子域名
   */
  function addSubDomain() {
    state.subDomainsDataSource.push({
      index: state.subDomainsDataSource.length,
      subDomain: ''
    })
    changeSubDomains()
  }

  /**
   * @description 删除子域名
   * @param index
   */
  function deleteSubDomain(index) {
    let _index
    for (let i = 0; i < state.subDomainsDataSource.length; i++) {
      if (state.subDomainsDataSource[i].index === index) {
        _index = index
        break
      }
    }
    state.subDomainsDataSource.splice(_index, 1)
    changeSubDomains()
  }

  /**
   * @description 修改波段号
   */
  function changeBandIds() {
    if (layer) {
      const _bandIds = []
      state.bandIdsDataSource.forEach(bandIdsData => {
        _bandIds.push(bandIdsData.bandId)
      })
      layer.bandIds = _bandIds
    }
  }

  /**
   * @description 添加波段号
   */
  function addeBandId() {
    state.bandIdsDataSource.push({
      index: state.bandIdsDataSource.length,
      bandId: ''
    })
    changeBandIds()
  }

  /**
   * @description 删除波段号
   * @param index
   */
  function deleteBandId(index) {
    let _index
    for (let i = 0; i < state.bandIdsDataSource.length; i++) {
      if (state.bandIdsDataSource[i].index === index) {
        _index = index
        break
      }
    }
    state.bandIdsDataSource.splice(_index, 1)
    changeBandIds()
  }

  /**
   * @description 添加lod
   */
  function addeLOD() {
    state.lodsDataSource.push({
      levelValue: state.lodsDataSource.length,
      resolution: 0
    })
    changeLODs()
  }

  /**
   * @description 删除lod
   * @param levelValue
   */
  function deleteLOD(levelValue) {
    let _index
    for (let i = 0; i < state.lodsDataSource.length; i++) {
      if (state.lodsDataSource[i].levelValue === levelValue) {
        _index = i
        break
      }
    }
    state.lodsDataSource.splice(_index, 1)
    changeLODs()
  }

  /**
   * @description 修改lod
   */
  function changeLODs() {
    if (layer) {
      const _lods = []
      state.lodsDataSource.forEach((lod, index) => {
        _lods.push(
          new zondy.layer.LOD({
            level: index,
            levelValue: lod.levelValue,
            resolution: lod.resolution,
            scale: lod.scale
          })
        )
      })
      state.layerInfo.tileInfo.lods = _lods
      layer.tileInfo = new zondy.layer.TileInfo(state.layerInfo.tileInfo)
    }
  }

  /**
   * @description 添加请求头
   */
  function addHeader() {
    state.headersDataSource.push({
      id: state.headersDataSource.length,
      name: '',
      value: ''
    })
    changeHeaders()
  }

  /**
   * @description 删除请求头
   * @param id
   */
  function deleteHeader(id) {
    let _index
    for (let i = 0; i < state.headersDataSource.length; i++) {
      if (state.headersDataSource[i].id === id) {
        _index = i
        break
      }
    }
    state.headersDataSource.splice(_index, 1)
    changeHeaders()
  }

  /**
   * @description 修改请求头
   */
  function changeHeaders() {
    if (layer) {
      const _headers = {}
      state.headersDataSource.forEach(header => {
        /*
         * fix(30797):【图层管理】Mapgis矢量瓦片展开请求头，点击添加，服务直接不显示
         * 修改说明: 修改请求头时，仅当请求头名称不为空时，才保存要设置的请求头参数
         * 版权所有: 武汉中地数码科技有限公司
         * 修改人: 杨琨 2025-12-29
         */
        if (header.name) {
          _headers[header.name] = header.value
        }
      })
      layer.headers = _headers
    }
  }

  /**
   * @description 添加返回字段
   */
  function addOutField() {
    state.outFieldsDataSource.push({
      id: state.outFieldsDataSource.length,
      field: ''
    })
    changeOutFields()
  }

  /**
   * @description 删除返回字段
   * @param id
   */
  function deleteOutField(id) {
    let _index
    for (let i = 0; i < state.outFieldsDataSource.length; i++) {
      if (state.outFieldsDataSource[i].id === id) {
        _index = i
        break
      }
    }
    state.outFieldsDataSource.splice(_index, 1)
    changeOutFields()
  }

  /**
   * @description 修改返回字段
   */
  function changeOutFields() {
    if (layer) {
      const _outFields = []
      state.outFieldsDataSource.forEach(outField => {
        _outFields.push(outField.field)
      })
      layer.outFields = _outFields
    }
  }

  /**
   * @description 添加扩展属性(非引擎)
   */
  function addExtendProp() {
    state.extendPropsDataSource.push({
      id: state.extendPropsDataSource.length,
      name: '',
      value: ''
    })
    changeExtendProps()
  }

  /**
   * @description 删除扩展属性(非引擎)
   * @param id
   */
  function deleteExtendProp(id) {
    let _index
    for (let i = 0; i < state.extendPropsDataSource.length; i++) {
      if (state.extendPropsDataSource[i].id === id) {
        _index = i
        break
      }
    }
    state.extendPropsDataSource.splice(_index, 1)
    changeExtendProps()
  }

  /**
   * @description 修改扩展属性(非引擎)
   */
  function changeExtendProps() {
    if (layer) {
      const _extendProps = {}
      state.extendPropsDataSource.forEach(prop => {
        _extendProps[prop.name] = prop.value
      })
      layer.extendProps = _extendProps
    }
  }

  /**
   * @description 添加扩展属性(引擎)
   */
  function addExtensionOption() {
    state.extensionOptionsDataSource.push({
      id: state.extensionOptionsDataSource.length,
      name: '',
      value: ''
    })
    changeExtensionOptions()
  }

  /**
   * @description 添加扩展属性(引擎)
   * @param id
   */
  function deleteExtensionOption(id) {
    let _index
    for (let i = 0; i < state.extensionOptionsDataSource.length; i++) {
      if (state.extensionOptionsDataSource[i].id === id) {
        _index = i
        break
      }
    }
    state.extensionOptionsDataSource.splice(_index, 1)
    changeExtensionOptions()
  }

  /**
   * @description 删除扩展属性(引擎)
   */
  function changeExtensionOptions() {
    if (layer) {
      const _extensionOptions = {}
      state.extensionOptionsDataSource.forEach(prop => {
        _extensionOptions[prop.name] = prop.value
      })
      layer.extensionOptions = _extensionOptions
    }
  }

  /**
   * @description 修改瓦片信息
   */
  function changeTileInfo() {
    if (layer) {
      layer.tileInfo = new zondy.layer.TileInfo(layer.tileInfo)
    }
  }

  /**
   * @description 修改当前激活图层
   * @param { String } sublayerId 子图层Id
   */
  function changeActiveLayer(sublayerId) {
    if (layer) {
      const sublayer = layer.findSublayerById(sublayerId)
      if (sublayer) {
        layer.activeLayer = sublayer
      }
    }
  }

  /**
   * 获取选择框选项
   * @param config
   * @param layerInfo
   * @returns
   */
  function getSelectConfigs(config, layerInfo) {
    if (config.dateField) {
      return config.formatFunction(layerInfo[config.dateField])
    }
    return config.formatFunction()
  }

  /**
   * 更改图层显示级别范围
   * @param showLevelRange 包含开始级别和结束级别的数组，格式为[number, number]
   */
  function changeShowLevelRange(showLevelRange: number[]) {
    if (layer) {
      layer.type === LayerType.WMTS
        ? layer.setProperty('activeLayer.tileMatrixSet.tileInfo.startLevel', showLevelRange[0])
        : layer.setProperty('tileInfo.startLevel', showLevelRange[0])
      layer.type === LayerType.WMTS
        ? layer.setProperty('activeLayer.tileMatrixSet.tileInfo.endLevel', showLevelRange[1])
        : layer.setProperty('tileInfo.endLevel', showLevelRange[1])
    }
  }

  /**
   * 根据层级获取文本颜色
   * @param level 图层层级
   * @returns 返回对应的颜色值，如果在显示范围内则返回空字符串，否则返回'gray'
   */
  function getTextColorByLevel(level: number) {
    let color = 'gray'
    if (level >= state.showLevelRange[0] && level <= state.showLevelRange[1]) {
      color = ''
    }
    return color
  }

  /**
   * 判断指定的图层类型是否支持瓦片显示模式
   *
   * @param type 图层类型，用于判断是否支持瓦片显示模式
   * @returns 如果支持瓦片显示模式则返回true，否则返回false
   */
  function isSupportTileDisplayStrategy(type: string) {
    return (
      type === LayerType.IGSTile ||
      type === LayerType.ArcGISTile ||
      type === LayerType.webTile ||
      type === LayerType.IGSImageTile ||
      type === LayerType.IGSVectorTile ||
      type === LayerType.WMTS
    )
  }

  // 初始化
  function _init() {
    if (!layer) {
      return
    }
    state.layerInfo = layer.toJSON()

    /*
     * fix(10078): common库10.7.8.5版本以后，图层toJSON导出的capabilities对象过大，因此删除了capabilities属性，组件库需要对接
     * 修改说明: 图层属性和图层信息组件中，从图层上直接获取capabilities参数
     * 版权所有: 武汉中地数码科技有限公司
     * 修改人: 杨琨 2026-1-26
     */
    const capabilities = layer.capabilities?.toJSON()

    /*
     * fix(30546): Vue3图层管理组件，对接最新的图层capabilties属性
     * 修改说明: Vue3图层管理组件，对接最新的图层capabilties属性
     * 版权所有: 武汉中地数码科技有限公司
     * 修改人: 杨琨 2025-12-18
     */
    // 获取UI配置
    state.labelUIConfig = _getUIConfig({
      capability: capabilities,
      type: 'label',
      excludeConfigs: [
        defaultSelectUIConfig,
        defaultActiveLayerUIConfig,
        defaultOpacityUIConfig,
        defaultCollapseUIConfig
      ]
    })
    state.booleanUIConfig = _getUIConfig({
      capability: capabilities,
      type: 'boolean',
      excludeConfigs: [
        defaultSelectUIConfig,
        defaultActiveLayerUIConfig,
        defaultOpacityUIConfig,
        defaultCollapseUIConfig
      ]
    })
    state.selectUIConfig = _getUIConfig({
      capability: capabilities,
      type: 'select',
      defaultUIConfig: defaultSelectUIConfig
    })
    state.activeLayerUIConfig = _getUIConfig({
      capability: capabilities,
      type: 'activeLayer',
      defaultUIConfig: defaultActiveLayerUIConfig
    })
    state.opacityUIConfig = _getUIConfig({
      capability: capabilities,
      type: 'opacity',
      defaultUIConfig: defaultOpacityUIConfig
    })
    state.collapseUIConfig = _getUIConfig({
      capability: capabilities,
      type: 'collapse',
      defaultUIConfig: defaultCollapseUIConfig
    })
    if (state.layerInfo.subDomains) {
      state.subDomainsDataSource = _getTableDataSourceBySubDomains(state.layerInfo.subDomains)
    }
    if (state.layerInfo.bandIds) {
      state.bandIdsDataSource = _getTableDataSourceByBandIds(state.layerInfo.bandIds)
    }
    /*
     * fix(30617): 【图层管理】wmts服务在前端应用中，图层属性中瓦片显示模式参数设置异常
     * 修改说明: 当图层类型为WMTS图层时，要从activeLayer上获取tileInfo参数
     * 版权所有: 武汉中地数码科技有限公司
     * 修改人: 杨琨 2025-12-23
     */
    let tileInfo
    if (state.layerInfo.type === LayerType.WMTS) {
      const { activeLayer } = state.layerInfo
      const { tileMatrixSetId, tileMatrixSets } = activeLayer
      for (let index = 0; index < tileMatrixSets.length; index++) {
        if (tileMatrixSetId === tileMatrixSets[index].id) {
          tileInfo = tileMatrixSets[index].tileInfo
          break
        }
      }
    } else {
      tileInfo = state.layerInfo.tileInfo
    }
    if (tileInfo) {
      state.lodsDataSource = _getTableDataSourceByLODs(tileInfo.lods)
      state.showLevelRange = _getShowLevelRange(tileInfo)
    }
  }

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
   * @private
   * @description 根据子域名构造子域名表格数据源
   * @param subDomains 子域名
   * @returns
   */
  function _getTableDataSourceBySubDomains(subDomains) {
    const dataSource = []
    subDomains.forEach((value, index) => {
      dataSource.push({
        index,
        subDomain: value
      })
    })
    return dataSource
  }

  /**
   * @private
   * @description 根据波段号构造波段号表格数据源
   * @param bandIds 波段号
   * @returns
   */
  function _getTableDataSourceByBandIds(bandIds) {
    const dataSource = []
    bandIds.forEach((value, index) => {
      dataSource.push({
        index,
        bandId: value
      })
    })
    return dataSource
  }

  /**
   * @private
   * @description 根据LODs构造LODs表格数据源
   * @param lods LODs
   * @returns
   */
  function _getTableDataSourceByLODs(lods) {
    const dataSource = []
    lods.forEach((lod, index) => {
      dataSource.push({
        index,
        levelValue: lod.levelValue,
        resolution: lod.resolution,
        scale: lod.resolution
      })
    })
    return dataSource
  }

  /**
   * 获取图层显示层级范围
   * @param tileInfo 瓦片信息对象，包含startLevel和endLevel属性
   * @returns 返回一个数组，包含起始层级和结束层级
   */
  function _getShowLevelRange(tileInfo: { startLevel: number; endLevel: number }) {
    return [tileInfo.startLevel, tileInfo.endLevel]
  }

  return {
    ...toRefs(state),
    // 下面是计算属性
    showLayerSelect,
    showOpacity,
    pictureFormatOptions,
    // 下面是普通数据
    layerTypes,
    sublayerTypes,
    lengthUnitOptions,
    elevationInfoModeOptions,
    subDomainColumns,
    bandIdsColumns,
    lodsColumns,
    headersColumns,
    outFieldsColumns,
    extendPropsColumns,
    extensionOptionsColumns,
    tileDisplayStrategyOptions,
    tileDisplaLodsColumns,
    // 下面是方法
    changeLayerAttribute,
    changeElevationInfo,
    changeExtent,
    changeSubDomains,
    addSubDomain,
    deleteSubDomain,
    changeBandIds,
    addeBandId,
    deleteBandId,
    deleteLOD,
    addeLOD,
    changeLODs,
    addHeader,
    deleteHeader,
    changeHeaders,
    addOutField,
    deleteOutField,
    changeOutFields,
    addExtendProp,
    deleteExtendProp,
    changeExtendProps,
    addExtensionOption,
    deleteExtensionOption,
    changeExtensionOptions,
    changeTileInfo,
    changeActiveLayer,
    getSelectConfigs,
    changeShowLevelRange,
    getTextColorByLevel,
    isSupportTileDisplayStrategy
  }
}
