import { TokenAttachType, LayerType } from '@mapgis/webclient-common'
import { reactive, toRefs, watch, computed } from 'vue'
import type { SetupContext } from 'vue'
import { ThirdPartyServiceTypes } from './types'
import type { ServiceSelectProps, ServiceSelectEmits } from './types'
import { validURL } from '@mapgis/webclient-vue3-ui-utils'

export const useServiceSelect = (props: ServiceSelectProps, emit: SetupContext<ServiceSelectEmits>['emit']) => {
  // 状态数据
  const state = reactive({
    // 根目录服务地址
    serviceRootUrl: props.serviceRootUrl,
    // serviceRootTokenKey
    serviceRootTokenKey: 'token',
    // serviceRootTokenValue
    serviceRootTokenValue: props.serviceRootToken,
    // 服务类型
    serviceType: props.serviceType,
    // 服务地址
    serviceUrl: props.serviceUrl,
    // 令牌字段名
    serviceTokenKey: props.tokenKey,
    // 令牌值
    serviceTokenValue: props.tokenValue,
    // 令牌位置
    tokenAttachType: props.tokenAttachType,
    // 选择器下拉框宽度
    dropdownWidth: props.dropdownWidth,
    // 目录服务器配置框是否显示
    serverConfigVisible: false,
    // 目录服务器配置表单数据
    serverConfigFormData: {
      rootUrl: '',
      useToken: false,
      token: ''
    },
    // 是否需要服务令牌
    needServiceToken: props.tokenValue?.trim() ? true : false,
    // 服务列表选择框是否显示
    serviceListVisible: false,
    // 服务地址校验结果
    serviceUrlStatus: '',
    // 服务地址校验结果提示
    serviceUrlHelp: '',
    // 服务根地址校验结果
    serviceRootUrlStatus: '',
    // 服务根地址校验结果提示
    serviceRootUrlHelp: ''
  })

  // 可显示的服务类型列表
  const showServiceTypes = computed(() => {
    // 需要根据showMode进行过滤
    const servicesTypes = props.defaultSupportedServiceProtocolTypes.filter(item => {
      if (props.showMode === 'all') {
        return true
      } else if (props.showMode === '2D') {
        return item['2D']
      } else if (props.showMode === '3D') {
        return item['3D']
      }
    })

    if (props.supportThirdPartyServices) {
      servicesTypes.push(
        ...props.defaultThirdPartyServiceTypes.filter(item => {
          if (props.showMode === 'all') {
            return true
          } else if (props.showMode === '2D') {
            return item['2D']
          } else if (props.showMode === '3D') {
            return item['3D']
          }
        })
      )
    }

    return servicesTypes
  })

  const currentServiceTypeItem = computed(() => {
    return showServiceTypes.value.find(item => {
      if (item.type === state.serviceType) {
        return true
      }
    })
  })

  const isThirdPartyServiceType = computed(() => {
    return ThirdPartyServiceTypes.some(item => item.type === state.serviceType)
  })

  const hasServiceRootUrl = computed(() => {
    return !!(state.serviceRootUrl && state.serviceRootUrl.trim())
  })

  watch(
    () => [props.serviceRootUrl, props.serviceRootToken],
    () => {
      state.serviceRootUrl = props.serviceRootUrl
      state.serviceRootTokenValue = props.serviceRootToken
    }
  )

  watch(
    () => [props.serviceType, props.serviceUrl, props.tokenKey, props.tokenValue, props.tokenAttachType],
    () => {
      state.serviceType = props.serviceType
      state.serviceUrl = props.serviceUrl
      state.serviceTokenKey = props.tokenKey
      state.serviceTokenValue = props.tokenValue
      state.tokenAttachType = props.tokenAttachType
      state.needServiceToken = props.tokenValue?.trim() ? true : false
    }
  )

  watch(
    () => [
      state.serviceRootUrl,
      state.serviceRootTokenValue,
      state.serviceType,
      state.serviceUrl,
      state.serviceTokenKey,
      state.serviceTokenValue,
      state.tokenAttachType
    ],
    () => {
      emit('serviceChange', {
        serviceRootUrl: state.serviceRootUrl,
        serviceRootToken: state.serviceRootTokenValue,
        serviceType: state.serviceType,
        serviceUrl: state.serviceUrl,
        tokenKey: state.serviceTokenKey,
        tokenValue: state.serviceTokenValue,
        tokenAttachType: state.tokenAttachType,
        suggestServiceName: _getSuggestServiceName(state.serviceUrl, state.serviceType),
        isServiceUrlValid: state.serviceUrlStatus === 'success' ? true : false
      })
    }
  )

  // 监听弹窗打开，同步数据到表单
  watch(
    () => state.serverConfigVisible,
    visible => {
      if (visible) {
        state.serverConfigFormData = {
          rootUrl: state.serviceRootUrl,
          useToken: !!(state.serviceRootTokenValue && state.serviceRootTokenValue.trim()),
          token: state.serviceRootTokenValue
        }
      }
    }
  )

  /**
   * 服务类型改变时，清空服务地址
   */
  function handleServiceTypeChange() {
    state.serviceUrl = null
  }

  function handleServerConfigUseTokenChange() {
    if (!state.serverConfigFormData.useToken) {
      state.serverConfigFormData.token = ''
    }
  }

  function handleServerConfigSubmit() {
    // 对 serviceRootUrl 进行校验
    const rootUrl = state.serverConfigFormData.rootUrl?.trim()

    if (!rootUrl) {
      state.serviceRootUrlStatus = 'error'
      state.serviceRootUrlHelp = '服务根地址不能为空'
      return
    }

    if (!validURL(rootUrl)) {
      state.serviceRootUrlStatus = 'error'
      state.serviceRootUrlHelp = '无效的服务根地址'
      return
    }

    // 解析URL并校验路径
    try {
      const urlObj = new URL(rootUrl)
      const pathname = urlObj.pathname

      // 检查路径是否以 /igs/rest/services 开头
      if (!pathname.startsWith('/igs/rest/services')) {
        state.serviceRootUrlStatus = 'error'
        state.serviceRootUrlHelp =
          '服务根地址的路径部分必须以 /igs/rest/services 开头，例如：http(s)://<server>:<port>/igs/rest/services'
        return
      }

      // 校验通过
      state.serviceRootUrlStatus = 'success'
      state.serviceRootUrlHelp = ''
    } catch (error) {
      state.serviceRootUrlStatus = 'error'
      state.serviceRootUrlHelp = '无效的服务根地址格式'
      return
    }

    // 如果校验通过，更新状态并关闭弹窗
    state.serviceRootUrl = state.serverConfigFormData.rootUrl
    state.serviceRootTokenValue = state.serverConfigFormData.token || ''
    state.serverConfigVisible = false
  }

  function handleNeedServiceTokenChange() {
    if (!state.needServiceToken) {
      state.serviceTokenKey = ''
      state.serviceTokenValue = ''
    }
  }

  function handleServiceSelect({ url, token }) {
    state.serviceUrl = url
    if (token && token.trim() !== '') {
      state.serviceTokenKey = state.serviceRootTokenKey
      state.serviceTokenValue = token
    } else {
      state.serviceTokenKey = ''
      state.serviceTokenValue = ''
    }
    state.tokenAttachType = TokenAttachType.url
    state.needServiceToken = state.serviceTokenValue?.trim() ? true : false

    state.serviceListVisible = false

    handleValidateServiceUrl()
  }

  function _getSuggestServiceName(url, type) {
    let name = ''

    if (url && url.lastIndexOf('/') !== -1) {
      if (
        type === LayerType.GeoJSON ||
        url.includes('/igs/rest/mrms/docs/') ||
        url.includes('/igs/rest/mrms/tile/') ||
        url.includes('/igs/rest/g3d/')
      ) {
        // GeoJSON、IGS1.0的地图服务、IGS1.0的瓦片服务、IGS1.0的G3D服务 获取最后的内容
        name = url.substring(url.lastIndexOf('/') + 1)
      } else {
        url = url.substring(0, url.lastIndexOf('/'))
        if (type === LayerType.IGSFeature || type === LayerType.ArcGISMapImage || type === LayerType.ArcGISVectorTile) {
          // IGSFeature、ArcGISMapImage、ArcGISVectorTile获取倒数第三个/和倒数第二个/之间的内容
          if (url.lastIndexOf('/') !== -1) {
            url = url.substring(0, url.lastIndexOf('/'))
            name = url.slice(url.lastIndexOf('/') + 1)
          }
        } else {
          if (url.lastIndexOf('/') !== -1) {
            name = url.slice(url.lastIndexOf('/') + 1)
          }
        }
      }
    }

    return name
  }

  function handleValidateServiceUrl() {
    const value = state.serviceUrl?.trim()

    if (!value) {
      state.serviceUrlStatus = 'error'
      state.serviceUrlHelp = '服务地址不能为空'
    } else if (!validURL(value)) {
      state.serviceUrlStatus = 'error'
      state.serviceUrlHelp = '无效的服务地址'
    } else {
      state.serviceUrlStatus = 'success'
      state.serviceUrlHelp = ''
    }
  }

  return {
    ...toRefs(state),
    // 计算属性
    showServiceTypes,
    currentServiceTypeItem,
    isThirdPartyServiceType,
    hasServiceRootUrl,
    // 方法
    handleServiceTypeChange,
    handleServerConfigUseTokenChange,
    handleServerConfigSubmit,
    handleNeedServiceTokenChange,
    handleServiceSelect,
    handleValidateServiceUrl
  }
}
