import { reactive, toRefs, watch, computed, ref, onMounted, onUnmounted } from 'vue'
import type { SetupContext } from 'vue'
import { ProtocolType } from './types'
import type { ServiceSelectProps, ServiceSelectEmits } from './types'
import { RootServer, TokenAttachType } from '@mapgis/webclient-common'
import { uuid } from '@mapgis/webclient-vue3-ui-utils'
import debounce from 'lodash-es/debounce'

export const useServiceSelect = (
  props: ServiceSelectProps,
  emit: SetupContext<ServiceSelectEmits>['emit'],
  containerRef
) => {
  void emit

  // 状态数据
  const state = reactive({
    // 根目录服务地址
    rootServerUrl: props.rootServerUrl,
    // 请求头参数
    headers: props.headers,
    // tokenKey
    tokenKey: props.tokenKey,
    // token值
    tokenValue: props.tokenValue,
    // 服务地址
    serviceUrl: props.serviceNameKey,
    // token携带位置
    tokenPosition: TokenAttachType.url,
    // 服务类型选择框值
    serviceType: props.serviceType,
    // 最大显示的选择树节点标题长度
    maxTagTextLength: props.maxTagTextLength,
    // 选择器下拉框最大高度
    dropdownMaxHeight: props.dropdownMaxHeight,
    // 选择器下拉框宽度
    dropdownWidth: props.dropdownWidth,
    // 服务选择树数据
    treeData: [],
    // 是否显示选择下拉框
    showTree: false
  })

  const protocolTypeKeys = Object.keys(ProtocolType)
  // 服务类型选项
  const serviceTypeOptions = protocolTypeKeys.map(key => {
    return {
      label: ProtocolType[key].label,
      value: key
    }
  })

  if (!state.serviceType) {
    if (props.layerType) {
      state.serviceType = protocolTypeKeys.find(key => ProtocolType[key].layerType === props.layerType)
    }
  }

  // 判断树节点是否正在请求加载
  const _loading = ref(false)

  // 选择框弹框显示指示按钮图标
  const btnIcon = computed(() => {
    _updateCardPosition()
    return state.showTree ? 'mapgis-down' : 'mapgis-right'
  })

  const cardStyle = ref({})

  // 创建防抖版本的更新函数
  const _debouncedUpdatePosition = debounce(_updateCardPosition, 100)

  // 判断点击是否在 a-card 和containerRef外部
  function isClickOutsideCard(event: MouseEvent) {
    const cardElement = document.querySelector('.custom-service-select-card')
    // 检查点击是否发生在containerRef或cardElement内部
    const isClickInsideContainer = containerRef.value?.contains(event.target as Node) || false
    const isClickInsideCard = cardElement?.contains(event.target as Node) || false

    // 返回是否点击在外部（即不在container也不在card内）
    return !isClickInsideContainer && !isClickInsideCard
  }

  // 处理全局点击事件
  function handleGlobalClick(event: MouseEvent) {
    // 如果点击在a-card 和containerRef外部，隐藏tree
    if (state.showTree && isClickOutsideCard(event)) {
      state.showTree = false
    }
  }

  // 监听窗口大小变化和滚动事件
  onMounted(() => {
    window.addEventListener('resize', _debouncedUpdatePosition)
    window.addEventListener('scroll', _debouncedUpdatePosition, true)
    document.addEventListener('click', handleGlobalClick, true)
  })

  onUnmounted(() => {
    window.removeEventListener('resize', _debouncedUpdatePosition)
    window.removeEventListener('scroll', _debouncedUpdatePosition, true)
    document.removeEventListener('click', handleGlobalClick, true)
    state.showTree = false
  })

  watch(
    () => state.rootServerUrl,
    () => {
      _queryRootServiceList()
    }
  )

  // 监听 props.layerType 变化并同步到 state.serviceType
  watch(
    () => props.layerType,
    () => {
      const serviceType = protocolTypeKeys.find(key => ProtocolType[key].layerType === props.layerType)
      if (serviceType !== state.serviceType) {
        state.serviceType = serviceType
        // 当 serviceType 变化时重新查询服务列表
        _queryRootServiceList()
      }
    }
  )

  // 监听 state.serviceType 变化并触发相应操作
  watch(
    () => state.serviceType,
    (newServiceType, oldServiceType) => {
      if (newServiceType !== oldServiceType) {
        _queryRootServiceList()
      }
    }
  )

  /**
   * @description 查询根服务列表
   * @returns
   */
  function _queryRootServiceList(serviceNameKey?: string) {
    if (!state.rootServerUrl || !state.serviceType || _loading.value) {
      return
    }
    _loading.value = true
    state.treeData = []

    const { rootServerUrl, serviceType } = state

    const tokenInfo = _getTokenInfo()
    //初始化RootServer服务对象
    const rootServer = new RootServer({
      url: `${rootServerUrl}?includeServicesInFolder=true`,
      ...tokenInfo
    })
    const name = serviceNameKey ? serviceNameKey : ''
    rootServer
      .queryRootServiceList({ includeServicesInFolder: true, name, protocols: serviceType })
      .then(function (result) {
        state.treeData = _getTreeData(result.data)
        _loading.value = false
      })
      .catch(function (result) {
        _loading.value = false
      })
  }

  /**
   * @description 选择服务
   * @param serviceName 服务名
   * @param node 节点信息
   * @returns urls列表 [{protocol,url}]
   */
  function selectServiceName(serviceName, { node }) {
    const { isLeaf } = node
    if (!isLeaf) {
      return
    }
    state.serviceUrl = node.dataRef.url
    state.showTree = false
    const tokenInfo = _getTokenInfo()
    const urlInfo = {
      type: ProtocolType[state.serviceType].layerType,
      url: state.serviceUrl,
      ...tokenInfo
    }
    emit('change', urlInfo)
  }

  function onInputFocus() {
    if (state.treeData.length === 0) {
      _queryRootServiceList()
    }
    if (!state.showTree) {
      state.showTree = true
    }
  }

  /**
   * @description 切换树显示
   */
  function changeTreeShow() {
    if (state.treeData.length === 0) {
      _queryRootServiceList()
    }
    state.showTree = !state.showTree
  }

  /**
   * @description 根据服务名关键字查询
   */
  function searchByKey() {
    _queryRootServiceList(state.serviceUrl)
  }

  /**
   * @description 获取token信息
   * @returns
   */
  function _getTokenInfo() {
    const { headers, tokenKey, tokenValue, tokenPosition } = state
    let tokenInfo = {}
    if (headers) {
      tokenInfo = {
        headers
      }
    } else {
      if (tokenPosition === TokenAttachType.url) {
        tokenInfo = { tokenKey, tokenValue, tokenAttachType: TokenAttachType.url }
      } else if (tokenPosition === TokenAttachType.header) {
        tokenInfo = { headers: { [tokenKey]: tokenValue } }
      }
    }
    return tokenInfo
  }

  /**
   * @description 递归构造选择树结构
   * @param rootServerResult 服务返回的根节点数据
   * @param parentNames 所有父节点名，存在多级父节点，则父节点间使用斜杠分隔
   * @returns
   */
  function _getTreeData(rootServerResult, parentNames?) {
    const treeData = []
    const { services, folders } = rootServerResult
    if (services) {
      for (let i = 0; i < services.length; i++) {
        const service = services[i]
        const treeItem = {
          key: uuid(),
          title: service.name,
          protocols: service.protocols,
          url: `${state.rootServerUrl}/${parentNames ? `${parentNames}/` : ''}${service.name}/${ProtocolType[state.serviceType].serviceType}`,
          parentNames,
          isLeaf: true
        }
        treeData.push(treeItem)
      }
    }
    if (folders) {
      for (let i = 0; i < folders.length; i++) {
        const folder = folders[i]
        const { services: childServices, folders: childFolders } = folder
        if ((childServices && childServices.length > 0) || (childFolders && childFolders.length > 0)) {
          const folderItem = {
            value: folder.name,
            title: folder.name,
            key: uuid(),
            parentNames,
            children: _getTreeData(folder, `${parentNames ? `${parentNames}/` : ''}${folder.name}`)
          }
          treeData.push(folderItem)
        }
      }
    }
    return treeData
  }

  /**
   * @description 计算 card 的位置
   */
  function _updateCardPosition() {
    const { showTree, dropdownMaxHeight, dropdownWidth } = state
    if (containerRef.value && showTree) {
      const rect = containerRef.value.getBoundingClientRect()
      cardStyle.value = {
        position: 'absolute',
        top: `${rect.bottom + window.scrollY}px`,
        left: `${rect.left + window.scrollX}px`,
        'min-width': `${rect.width}px`,
        width: dropdownWidth ? `${dropdownWidth}px` : '',
        'max-height': `${dropdownMaxHeight}px`,
        zIndex: 1050
      }
    }
  }

  return {
    ...toRefs(state),
    serviceTypeOptions,
    btnIcon,
    cardStyle,
    onInputFocus,
    changeTreeShow,
    selectServiceName,
    searchByKey
  }
}
