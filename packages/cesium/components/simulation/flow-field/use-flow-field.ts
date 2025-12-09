import { reactive, toRefs, watch, onUnmounted } from 'vue'
import type { SetupContext } from 'vue'
import type { FlowFieldProps, FlowFieldEmits } from './types'
import { message } from '@mapgis/webclient-vue3-ui-utils'
import { useScene, useSceneState } from '@mapgis/webclient-vue3-cesium-hooks'
import netcdfjs from 'netcdfjs'

export const useFlowField = (props: FlowFieldProps, emit: SetupContext<FlowFieldEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused constiable warning (ts(6133)).
  // If the 'emit' constiable starts being actually used in the future, please remove them.
  void emit

  const { zondy, viewer } = useScene()
  const { backupLogarithmicDepthBuffer, updateLogarithmicDepthBuffer, restoreLogarithmicDepthBuffer } = useSceneState()

  // 状态数据
  const state = reactive({
    // 最大粒子数
    particlesNumber: props.particlesNumber,
    // 最大粒子数设置的下限
    minParticlesNumber: props.minParticlesNumber,
    // 最大粒子数设置的上限
    maxParticlesNumber: props.maxParticlesNumber,
    // 线宽
    lineWidth: props.lineWidth,
    // 拖尾透明度
    fadeOpacity: props.fadeOpacity,
    // 粒子运动速度
    speedFactor: props.speedFactor,
    // 服务地址
    baseUrl: props.serviceUrl
  })

  // 当前分析对象
  let currentWindAnalysis = null
  // 流场颜色配置
  const windColorConfig = [
    [0.015686, 0.054902, 0.847059],
    [0.12549, 0.313725, 1.0],
    [0.254902, 0.588235, 1.0],
    [0.427451, 0.756863, 1.0],
    [0.52549, 0.85098, 1.0],
    [0.611765, 0.933333, 1.0],
    [0.686275, 0.960784, 1.0],
    [0.807843, 1.0, 1.0],
    [1.0, 0.996078, 0.278431],
    [1.0, 0.921569, 0.0],
    [1.0, 0.768627, 0.0],
    [1.0, 0.564706, 0.0],
    [1.0, 0.282353, 0.0],
    [1.0, 0.0, 0.0],
    [0.835294, 0.0, 0.0],
    [0.619608, 0.0, 0.0]
  ]

  watch(
    [() => state.lineWidth, () => state.fadeOpacity, () => state.particlesNumber, () => state.speedFactor],
    _updateAnalysisParams
  )

  /**
   * 组件卸载时执行
   */
  onUnmounted(() => {
    clearState()
  })

  /**
   * 添加流场可视化
   * */
  async function add() {
    if (state.baseUrl) {
      try {
        const data = await _loadNetCDF(state.baseUrl)

        clearState()
        // 备份和更新场景状态
        _backupAndUpdateSceneState()

        if (currentWindAnalysis === null) {
          currentWindAnalysis = _createAnalysis(data)
        }

        currentWindAnalysis.init()
      } catch (error) {
        console.error('流场数据加载失败:', error)
        message.error('流场数据加载失败，请检查服务地址或网络')
      }
    } else {
      message.warning('请填写流场可视化服务地址')
    }
  }

  function clearState() {
    // 还原场景状态
    _restoreSceneState()
    // 清除分析对象
    _destroyAnalysis()
  }

  /**
   * 备份和更新场景状态
   */
  function _backupAndUpdateSceneState() {
    // 备份并设置对数深度缓存状态
    backupLogarithmicDepthBuffer()
    // 启用logarithmicDepthBuffer
    updateLogarithmicDepthBuffer(true)
  }

  /**
   * 还原场景状态
   */
  function _restoreSceneState() {
    // 还原对数深度缓存状态
    restoreLogarithmicDepthBuffer()
  }

  /**
   * 更新分析参数
   */
  function _updateAnalysisParams() {
    if (currentWindAnalysis === null) {
      return
    }

    currentWindAnalysis.fadeOpacity = state.fadeOpacity
    currentWindAnalysis.particlesNumber = state.particlesNumber
    currentWindAnalysis.speedFactor = state.speedFactor
    currentWindAnalysis.lineWidth = state.lineWidth
  }

  function _destroyAnalysis() {
    if (currentWindAnalysis) {
      currentWindAnalysis.remove()
    }
    currentWindAnalysis = null
  }

  function _createAnalysis(data) {
    const windAnalysis = new zondy.cesium.Wind3D(viewer, data, {
      //最大粒子数
      particlesNumber: state.particlesNumber,
      //拖尾透明度
      fadeOpacity: state.fadeOpacity,
      //粒子速度因子
      speedFactor: state.speedFactor,
      //线宽
      lineWidth: state.lineWidth,
      // 流场颜色配置
      colors: windColorConfig
    })
    return windAnalysis
  }

  /**
   * 解析流场可视化数据
   * @param {String} filePath 流场可视化数据地址
   * @return {Promise} 请求完毕后的promise对象
   * */
  async function _loadNetCDF(filePath: string): Promise<any> {
    try {
      const response = await fetch(filePath)
      if (!response.ok) {
        throw new Error(`Failed to load file: ${filePath}, status: ${response.status}`)
      }

      const arrayBuffer = await response.arrayBuffer()
      const NetCDF = new netcdfjs(arrayBuffer)

      // 把数组转为对象，并用每一项对应的name属性作为key
      const _arrayToMap = (array: any[]) => {
        return array.reduce(
          (map, object) => {
            map[object.name] = object
            return map
          },
          {} as Record<string, any>
        )
      }

      // 提取min, max的内部函数
      const _processCoordinate = (name: string) => {
        const raw = NetCDF.getDataVariable(name).flat()
        const array = new Float32Array(raw)
        let min = Infinity
        let max = -Infinity
        for (let i = 0; i < array.length; i++) {
          const val = array[i]
          if (val < min) min = val
          if (val > max) max = val
        }
        return { array, min, max }
      }

      // 提取min, max的内部函数
      const _processWindComponent = (varName: string, attrMap: Record<string, any>) => {
        const raw = NetCDF.getDataVariable(varName).flat()
        const array = new Float32Array(raw.length * 4)
        for (let i = 0; i < raw.length; i++) {
          const val = raw[i]
          const baseIndex = i * 4
          array[baseIndex] = val
          array[baseIndex + 1] = val
          array[baseIndex + 2] = val
          array[baseIndex + 3] = val
        }

        const minAttr = attrMap['min']
        const maxAttr = attrMap['max']
        if (!minAttr || typeof minAttr.value === 'undefined') {
          throw new Error(`Missing min attribute for ${varName}`)
        }
        if (!maxAttr || typeof maxAttr.value === 'undefined') {
          throw new Error(`Missing max attribute for ${varName}`)
        }

        return {
          array,
          min: minAttr.value,
          max: maxAttr.value
        }
      }

      // 组装最终返回的data
      const data: any = {}

      const dimensions = _arrayToMap(NetCDF.dimensions)
      data.dimensions = {
        lon: dimensions['lon']?.size,
        lat: dimensions['lat']?.size,
        lev: dimensions['lev']?.size
      }

      // 检测是否缺少必要维度
      const requiredDims = ['lon', 'lat', 'lev']
      for (const dim of requiredDims) {
        if (typeof data.dimensions[dim] === 'undefined') {
          throw new Error(`Missing dimension: ${dim}`)
        }
      }

      const variables = _arrayToMap(NetCDF.variables)
      const uVar = variables['U']
      const vVar = variables['V']

      if (!uVar || !vVar) {
        throw new Error('Missing U or V variable in NetCDF data')
      }

      const uAttributes = _arrayToMap(uVar.attributes)
      const vAttributes = _arrayToMap(vVar.attributes)

      data.lon = _processCoordinate('lon')
      data.lat = _processCoordinate('lat')
      data.lev = _processCoordinate('lev')

      data.U = _processWindComponent('U', uAttributes)
      data.V = _processWindComponent('V', vAttributes)

      return data
    } catch (error) {
      console.error('Error loading NetCDF data:', error)
      throw error
    }
  }

  return { ...toRefs(state), add, clearState }
}
