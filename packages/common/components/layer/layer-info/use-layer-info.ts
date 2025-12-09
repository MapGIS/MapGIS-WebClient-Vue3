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

  const { map, zondy } = useView()

  // 状态数据
  const state = reactive({
    // 当前选中图层的id
    checkedLayerId: '',
    // 图层信息
    layerInfo: undefined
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

  // 文本UI配置
  const labelUIConfig = {
    id: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.id,
      // 显示类型
      type: LayerInfoShowType.label,
      // 如果有面板，则决定面板是否显示
      visible: false,
      // 是否显示复制按钮
      showCopyIcon: false
    },
    clientId: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.clientId,
      // 显示类型
      type: LayerInfoShowType.label,
      // 如果有面板，则决定面板是否显示
      visible: false,
      // 是否显示复制按钮
      showCopyIcon: false
    },
    title: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.title,
      // 显示类型
      type: LayerInfoShowType.label,
      // 如果有面板，则决定面板是否显示
      visible: false,
      // 是否显示复制按钮
      showCopyIcon: false
    },
    description: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.description,
      // 显示类型
      type: LayerInfoShowType.label,
      // 如果有面板，则决定面板是否显示
      visible: false,
      // 是否显示复制按钮
      showCopyIcon: false
    },
    copyright: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.copyright,
      // 显示类型
      type: LayerInfoShowType.label,
      // 如果有面板，则决定面板是否显示
      visible: false,
      // 是否显示复制按钮
      showCopyIcon: false
    },
    type: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.type,
      // 显示类型
      type: LayerInfoShowType.label,
      // 对文本进行处理，以满足显示要求，可选项
      formatFunction: (value: string) => {
        return getLayerName(value)
      },
      // 如果有面板，则决定面板是否显示
      visible: false,
      // 是否显示复制按钮
      showCopyIcon: false
    },
    url: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.url,
      // 显示类型
      type: LayerInfoShowType.label,
      // 如果有面板，则决定面板是否显示
      visible: false,
      // 是否显示复制按钮
      showCopyIcon: true
    },
    visible: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.visible,
      // 显示类型
      type: LayerInfoShowType.label,
      // 对文本进行处理，以满足显示要求，可选项
      formatFunction: (value: boolean) => {
        return value ? '显示' : '隐藏'
      },
      // 如果有面板，则决定面板是否显示
      visible: false,
      // 是否显示复制按钮
      showCopyIcon: false
    },
    opacity: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.opacity,
      // 显示类型
      type: LayerInfoShowType.label,
      // 对文本进行处理，以满足显示要求，可选项
      formatFunction: (value: number) => {
        return value * 100 + '%'
      },
      // 如果有面板，则决定面板是否显示
      visible: false,
      // 是否显示复制按钮
      showCopyIcon: false
    },
    minScale: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.minScale,
      // 显示类型
      type: LayerInfoShowType.label,
      // 对文本进行处理，以满足显示要求，可选项
      formatFunction: (value: number) => {
        return '1:' + value
      },
      // 如果有面板，则决定面板是否显示
      visible: false,
      // 是否显示复制按钮
      showCopyIcon: false
    },
    maxScale: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.maxScale,
      // 显示类型
      type: LayerInfoShowType.label,
      // 对文本进行处理，以满足显示要求，可选项
      formatFunction: (value: number) => {
        return '1:' + value
      },
      // 如果有面板，则决定面板是否显示
      visible: false,
      // 是否显示复制按钮
      showCopyIcon: false
    },
    gdbp: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.gdbp,
      // 显示类型
      type: LayerInfoShowType.label,
      // 如果有面板，则决定面板是否显示
      visible: false,
      // 是否显示复制按钮
      showCopyIcon: true
    },
    activeScene: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.scene,
      // 显示类型
      type: LayerInfoShowType.label,
      // 对文本进行处理，以满足显示要求，可选项
      formatFunction: (activeScene: any) => {
        return activeScene.sceneName
      },
      // 如果有面板，则决定面板是否显示
      visible: false,
      // 是否显示复制按钮
      showCopyIcon: false
    },
    clippingArea: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.clippingArea,
      // 显示类型
      type: LayerInfoShowType.label,
      // 对文本进行处理，以满足显示要求，可选项
      formatFunction: (clippingArea: boolean) => {
        return clippingArea ? '已启用' : '未启用'
      },
      // 是否显示复制按钮
      showCopyIcon: false
    },
    renderMode: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.renderMode,
      // 显示类型
      type: LayerInfoShowType.label,
      // 对文本进行处理，以满足显示要求，可选项
      formatFunction: (renderMode: string) => {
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
      },
      // 是否显示复制按钮
      showCopyIcon: false
    },
    isAntialiasing: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.isAntialiasing,
      // 显示类型
      type: LayerInfoShowType.label,
      // 对文本进行处理，以满足显示要求，可选项
      formatFunction: (isAntialiasing: boolean) => {
        return isAntialiasing ? '已启用' : '未启用'
      },
      // 是否显示复制按钮
      showCopyIcon: false
    },
    replaceStyleURL: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.replaceStyleURL,
      // 显示类型
      type: LayerInfoShowType.label,
      // 对文本进行处理，以满足显示要求，可选项
      formatFunction: (replaceStyleURL: boolean) => {
        return replaceStyleURL ? '已启用' : '未启用'
      },
      // 是否显示复制按钮
      showCopyIcon: false
    },
    interpolation: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.interpolation,
      // 显示类型
      type: LayerInfoShowType.label,
      // 对文本进行处理，以满足显示要求，可选项
      formatFunction: (interpolation: string) => {
        const RasterInterpolationType = zondy.enum.RasterInterpolationType
        switch (interpolation) {
          case RasterInterpolationType.nearestNeighbor:
          default:
            return '最近邻插值'
          case RasterInterpolationType.bilinearInterpolation:
            return '双线性插值'
        }
      },
      // 是否显示复制按钮
      showCopyIcon: false
    },
    rasterFunction: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.rasterFunction,
      // 显示类型
      type: LayerInfoShowType.label,
      // 对文本进行处理，以满足显示要求，可选项
      formatFunction: (rasterFunction: Function) => {
        return rasterFunction ? '已启用' : '未启用'
      },
      // 是否显示复制按钮
      showCopyIcon: false
    },
    tileSliceType: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.tileSliceType,
      // 显示类型
      type: LayerInfoShowType.label,
      // 对文本进行处理，以满足显示要求，可选项
      formatFunction: (tileSliceType: string) => {
        const TileSliceType = zondy.enum.TileSliceType
        switch (tileSliceType) {
          case TileSliceType.wmts:
          default:
            return 'WMTS方式'
          case TileSliceType.tms:
            return 'TMS方式'
        }
      },
      // 是否显示复制按钮
      showCopyIcon: false
    },
    activeLayer: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.activeLayer,
      // 显示类型
      type: LayerInfoShowType.label,
      // 对文本进行处理，以满足显示要求，可选项
      formatFunction: (activeLayer: any) => {
        return activeLayer.title
      },
      // 是否显示复制按钮
      showCopyIcon: false
    },
    tileMatrixSetId: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.tileMatrixSetId,
      // 显示类型
      type: LayerInfoShowType.label,
      // 是否显示复制按钮
      showCopyIcon: false
    },
    supportArc3: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.supportArc3,
      // 显示类型
      type: LayerInfoShowType.label,
      // 对文本进行处理，以满足显示要求，可选项
      formatFunction: (supportArc3: boolean) => {
        return supportArc3 ? '已启用' : '未启用'
      },
      // 是否显示复制按钮
      showCopyIcon: false
    },
    maxFrameSize: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.maxFrameSize,
      // 显示类型
      type: LayerInfoShowType.label,
      // 是否显示复制按钮
      showCopyIcon: false
    },
    originPoint: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.originPoint,
      // 显示类型
      type: LayerInfoShowType.label,
      // 对文本进行处理，以满足显示要求，可选项
      formatFunction: (originPoint: any) => {
        return '[ ' + originPoint.coordinates[0] + ' , ' + originPoint.coordinates[0] + ' ]'
      },
      // 是否显示复制按钮
      showCopyIcon: false
    },
    beginLevel: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.beginLevel,
      // 显示类型
      type: LayerInfoShowType.label,
      // 是否显示复制按钮
      showCopyIcon: false
    },
    endLevel: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.endLevel,
      // 显示类型
      type: LayerInfoShowType.label,
      // 是否显示复制按钮
      showCopyIcon: false
    },
    layerIndex: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.layerIndex,
      // 显示类型
      type: LayerInfoShowType.label,
      // 是否显示复制按钮
      showCopyIcon: false
    },
    imageFormat: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.imageFormat,
      // 显示类型
      type: LayerInfoShowType.label,
      // 对文本进行处理，以满足显示要求，可选项
      formatFunction: (format: string) => {
        return format.toUpperCase()
      },
      // 是否显示复制按钮
      showCopyIcon: false
    },
    imageWidth: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.imageSize,
      // 显示类型
      type: LayerInfoShowType.label,
      // 对文本进行处理，以满足显示要求，可选项
      formatFunction: (width: string, layerInfo: any) => {
        return width + ' , ' + layerInfo.imageHeight
      },
      // 是否显示复制按钮
      showCopyIcon: false
    },
    imageMaxWidth: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.imageMaxWidth,
      // 显示类型
      type: LayerInfoShowType.label,
      // 对文本进行处理，以满足显示要求，可选项
      formatFunction: (width: string, layerInfo: any) => {
        return width + ' , ' + layerInfo.imageMaxHeight
      },
      // 是否显示复制按钮
      showCopyIcon: false
    },
    imageTransparency: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.imageTransparency,
      // 显示类型
      type: LayerInfoShowType.label,
      // 对文本进行处理，以满足显示要求，可选项
      formatFunction: (imageTransparency: boolean) => {
        return imageTransparency ? '透明' : '不透明'
      },
      // 是否显示复制按钮
      showCopyIcon: false
    },
    httpMethod: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.httpMethod,
      // 显示类型
      type: LayerInfoShowType.label,
      // 如果有面板，则决定面板是否显示
      visible: false,
      // 是否显示复制按钮
      showCopyIcon: false
    },
    requestVertexNormals: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.requestVertexNormals,
      // 显示类型
      type: LayerInfoShowType.label,
      // 对文本进行处理，以满足显示要求，可选项
      formatFunction: (requestVertexNormals: boolean) => {
        return requestVertexNormals ? '已启用' : '未启用'
      },
      // 是否显示复制按钮
      showCopyIcon: false
    }
  }

  // 折叠面板UI配置
  const collapseUIConfig = {
    elevationInfo: {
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
    },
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
    spatialReference: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.spatialReference,
      // 显示类型
      type: LayerInfoShowType.spatialReference,
      // 如果有面板，则决定面板是否显示
      visible: false
    },
    extent: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.extent,
      // 显示类型
      type: LayerInfoShowType.extent
    },
    tileInfo: {
      // 要显示属性的名称
      label: LayerIndoShowTitle.tileInfo,
      // 显示类型
      type: LayerInfoShowType.tileInfo,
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

      await navigator.clipboard.writeText(textToCopy)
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
    labelUIConfig,
    collapseUIConfig,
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
