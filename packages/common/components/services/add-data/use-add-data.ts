import { reactive, toRefs, computed, watch, onMounted } from 'vue'
import type { SetupContext } from 'vue'
import type { AddDataProps, AddDataEmits, DataItem } from './types'
import { TokenAttachType, LayerType } from '@mapgis/webclient-common'
import { uuid, message } from '@mapgis/webclient-vue3-ui-utils'

export const useAddData = (props: AddDataProps, emit: SetupContext<AddDataEmits>['emit'], dataListRef) => {
  void emit

  const defaultServiceParams: DataItem = {
    // 服务类型
    type: LayerType.IGSMapImage,
    // token键名
    tokenKey: '',
    // token值
    tokenValue: '',
    // token附加位置
    tokenPosition: TokenAttachType.url,
    // 服务地址
    url: '',
    // 服务标题
    title: ''
  }

  const defaultFileParams: DataItem = {
    // 文件类型
    type: '6X',
    // token键名
    tokenKey: '',
    // token值
    tokenValue: '',
    // token附加位置
    tokenPosition: TokenAttachType.url,
    // 文件地址
    url: '',
    // 文件标题
    title: ''
  }

  // 状态数据
  const state = reactive({
    // 当前激活的tab页签 ('list'|'url'|'file')
    tab: 'list',
    // 所有tab页签配置
    tabs: [
      { key: 'list', label: '数据列表' },
      { key: 'url', label: 'URL' },
      { key: 'file', label: '文件' }
    ],
    // 服务类型选项列表
    serviceTypeOptions: [],
    // 服务参数配置
    serviceParams: defaultServiceParams,
    // 文件参数配置
    fileParams: defaultFileParams,
    // 文件类型项列表
    fileItems: props.fileItems || [],
    // 资源服务器基础URL
    resourceServerUrl: '',
    // 上传区域提示文本
    uploadDraggerLabel: '单击或将文件拖到该区域以上传',
    // 上传文件命名规则提示
    uploadDraggerTip: `文件名不能包含下列任何字符：.\\*/:'?"<>|%#$&()_+=@《》{}[]~^`,
    // 已添加的数据列表
    dataList: [],
    // 是否禁用文件地址输入框
    isDisabled: true
  })

  // 默认支持的文件类型配置
  const defaultFileItems = [
    {
      id: '6X',
      label: 'MapGIS 6X file',
      accept: '.wp,.wt,.wl'
    },
    {
      id: 'SHP',
      label: 'Esri Shapefile',
      accept: '.zip'
    },
    {
      id: 'TIF',
      label: 'GeoTIFF数据',
      accept: '.tif,.tiff,.ovr'
    }
  ]

  // 监听数据文件类型项变化
  watch(
    () => props.fileItems,
    () => {
      state.fileItems = props.fileItems
      _initFileItems()
    },
    {
      deep: true
    }
  )

  // 监听数据文件类型项变化
  watch(
    () => state.fileParams.type,
    () => {
      if (!['TIF', 'SHP', '6X'].includes(state.fileParams.type)) {
        emit('customFileInfo', state.fileParams)
      }
    },
    {
      deep: true
    }
  )

  // 初始化服务类型选项列表
  state.serviceTypeOptions = [
    { value: LayerType.IGSMapImage, label: 'MapGIS地图服务' }, // IGServer REST地图服务，包括瓦片服务接口
    { value: LayerType.IGSTile, label: 'MapGIS瓦片服务' }, // IGServer REST栅格瓦片服务，仅支持通过瓦片文件或mongo发布的形式
    { value: LayerType.IGSFeature, label: 'MapGIS要素服务' }, // IGServer REST要素服务
    { value: LayerType.IGSVectorTile, label: '矢量瓦片服务' }, // IGServer REST矢量瓦片服务
    { value: LayerType.WMS, label: 'OGC WMS服务' }, // OGC服务类别
    { value: LayerType.WFS, label: 'OGC WFS服务' },
    { value: LayerType.WMTS, label: 'OGC WMTS服务' },
    { value: LayerType.ArcGISMapImage, label: 'ArcGIS地图服务' }, // ArcGIS Rest地图服务协议
    { value: LayerType.ArcGISVectorTile, label: 'ArcGIS矢量瓦片服务' }, // ArcGIS Rest矢量瓦片服务
    { value: LayerType.IGSScene, label: 'MapGIS场景服务' }, // IGServer REST场景服务
    { value: LayerType.M3DModelCache, label: 'M3D模型缓存服务' }, // IGServer REST三维缓存服务
    { value: LayerType.cesium3DTilesModelCache, label: '3DTiles服务' }, // IGServer REST 3DTiles服务
    { value: LayerType.terrain, label: 'MapGIS地形服务' }, // IGServer REST地形服务
    { value: LayerType.webTile, label: '互联网瓦片服务' }, // 互联网瓦片服务
    { value: LayerType.GeoJSON, label: 'GEOJSON' } // GeoJSON服务
  ]

  /**
   * 获取所有可用的数据类型（包括服务类型和文件类型）
   */
  const dataTypes = computed(() => {
    const serviceTypes = state.serviceTypeOptions.map(item => {
      return {
        value: item.value,
        text: item.label
      }
    })
    const fileTypes = state.fileItems.map(item => {
      return {
        value: item.id,
        text: item.label
      }
    })
    return [...serviceTypes, ...fileTypes]
  })

  /**
   * 判断当前服务类型是否需要显示服务选择组件
   */
  const showServiceSelect = computed(() => {
    if (
      [
        LayerType.IGSMapImage,
        LayerType.IGSTile,
        LayerType.IGSFeature,
        LayerType.IGSVectorTile,
        LayerType.IGSScene,
        LayerType.M3DModelCache,
        LayerType.IGSMapImage,
        LayerType.terrain,
        LayerType.IGSVectorTile
      ].includes(state.serviceParams.type)
    ) {
      return true
    }

    return false
  })

  /**
   * 判断当前文件类型是否需要显示文件上传参数设置
   */
  const showFileUploadParams = computed(() => {
    const defaultFileTypes = defaultFileItems.map(item => item.id)
    if (defaultFileTypes.includes(state.fileParams.type)) {
      return true
    }
    return false
  })

  /**
   * 获取当前选中的文件类型配置
   */
  const currentFileType = computed(() => {
    const currentFileType = state.fileItems.find(item => item.id === state.fileParams.id)
    if (currentFileType) {
      return currentFileType
    }
    return undefined
  })

  onMounted(() => {
    _initFileItems()
  })

  function _initFileItems() {
    // 初始化默认的文件类型项
    if (!state.fileItems || state.fileItems.length === 0) {
      state.fileItems = [...defaultFileItems]
    } else {
      // 如果存在传入的内置ID，则完整填充默认的文件类型项
      state.fileItems = state.fileItems.map(item => {
        const defaultItem = defaultFileItems.find(defaultItem => defaultItem.id === item.id)
        return defaultItem ? { ...defaultItem, ...item } : item
      })
    }
  }

  /**
   * 更新服务选择组件中选中的服务信息
   * @param val 新选中的服务参数
   */
  function getServiceInfo(val) {
    state.serviceParams = { ...val }
  }

  /**
   * 添加服务到数据列表
   */
  function addService() {
    // 检查是否已经存在相同的URL
    const existingItem = state.dataList.find(item => item.url === state.serviceParams.url)
    // 如果存在相同URL的数据，则给出提示
    if (existingItem) {
      message.warning('数据列表中已存在相同地址的数据')
    } else {
      state.dataList.push({
        ...state.serviceParams,
        visible: true,
        id: uuid()
      })
      // 添加服务后，切到数据列表页
      state.tab = 'list'
      // 重置添加服务参数
      state.serviceParams = { ...defaultServiceParams }
    }
  }

  /**
   * 文件上传状态变化回调
   */
  function fileUploadChange(info) {
    if (info.file.status === 'done') {
      state.isDisabled = false
    }
  }

  /**
   * 添加文件到数据列表
   */
  function addFile() {
    // 检查是否已经存在相同的URL
    const existingItem = state.dataList.find(item => item.url === state.fileParams.url)
    // 如果存在相同URL的数据，则给出提示
    if (existingItem) {
      message.warning('数据列表中已存在相同地址的数据')
    } else {
      state.dataList.push({
        ...state.fileParams,
        visible: true,
        id: uuid()
      })
      // 添加服务后，切到数据列表页
      state.tab = 'list'
      // 重置添加服务参数
      state.fileParams = { ...defaultFileParams }
    }
  }

  /**
   * 'TIF', 'SHP', '6X'文件上传到igs服务器
   */
  function _uploadFile(params) {
    if (['TIF', 'SHP', '6X'].includes(state.fileParams.type)) {
      const uploadUrl = `${state.resourceServerUrl}/files`
      return fetch(uploadUrl, {
        method: 'POST',
        body: params
        // Content-Type 会由浏览器自动设置为 multipart/form-data 并包含 boundary
      })
    }
    return null
  }

  /**
   * 'TIF', 'SHP', '6X'文件上传前的处理函数
   */
  async function beforeUpload(file) {
    const formData = new FormData()
    formData.append('files', file)
    if (state.fileParams.type === 'SHP') {
      formData.append('unZip', 'true')
    }
    try {
      const response = await _uploadFile(formData)
      if (response && response.ok) {
        const res = await response.json()
        let path = ''
        state.isDisabled = false
        if (res.uploadFiles[0].name.endsWith('.zip')) {
          // 上传的是zip压缩包(即shp类型文件)
          const shpItem = res.uploadFiles.find(item => item.path.endsWith('shp'))
          path = shpItem.path
        } else {
          path = res.uploadFiles[0].path
        }
        const UrlObj = new URL(state.resourceServerUrl)
        const origin = UrlObj.origin
        state.fileParams.url = `${origin}/igs/rest/mrfs/layers?gdbps=${path}`
      } else {
        message.error('上传失败')
      }
    } catch (e) {
      message.error('上传失败')
    }
    return false
  }

  function getDataList() {
    const dataList = dataListRef.value.getDataList()
    return dataList
  }

  function addCustomService(customService) {
    const { value, label } = customService
    if (value && label) {
      state.serviceTypeOptions.push({
        value,
        label
      })
    }
  }

  /**
   * 添加自定义图层到地图视图
   * @param dataItem 数据项
   */
  function handleAddCustomLayer(dataItem: DataItem) {
    // 自定义图层由组件外部自行处理
    emit('addCustomLayer', dataItem)
  }

  /**
   * 从地图视图中移除自定义图层
   * @param dataItem 数据项
   */
  function handleRemoveCustomLayer(dataItem: DataItem) {
    // 自定义图层由组件外部自行处理
    emit('removeCustomLayer', dataItem)
  }

  function setFileParams(params) {
    state.fileParams = { ...params }
    state.isDisabled = false
  }

  return {
    ...toRefs(state),
    showServiceSelect,
    showFileUploadParams,
    currentFileType,
    dataTypes,
    getServiceInfo,
    addService,
    fileUploadChange,
    addFile,
    beforeUpload,
    getDataList,
    addCustomService,
    handleAddCustomLayer,
    handleRemoveCustomLayer,
    setFileParams
  }
}
