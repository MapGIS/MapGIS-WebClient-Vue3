import { reactive, toRefs, watch, onBeforeMount } from 'vue'
import type { SetupContext } from 'vue'
import type { ClassBreakRendererProps, ClassBreakRendererEmits } from '../types'
import { useView } from '@mapgis/webclient-vue3-common-hooks'
import { ClassBreakMode } from '../types'
import { message } from '@mapgis/webclient-vue3-ui-utils'

export const useClassBreakRenderer = (
  props: ClassBreakRendererProps,
  emit: SetupContext<ClassBreakRendererEmits>['emit']
) => {
  void props
  void emit

  const { zondy } = useView()
  const { SymbolType, GeometryType } = zondy.enum

  /**
   * 初始化组件
   * @param {any} renderer 单值渲染器JSON对象或者common库的单值渲染器对象
   */
  const _init = (renderer: any) => {
    renderer = renderer || {}
    // 将渲染器对象转为JSON对象
    state.renderer = zondy.renderer.ClassBreakRenderer.fromJSON(renderer)
    // 更新分段数
    if (state.renderer.classBreakInfos.length !== 0) {
      state.classBreakLength = state.renderer.classBreakInfos.length
    } else {
      state.classBreakLength = 4
    }
    // 更新分段模式
    state.classBreakMode = props.classBreakMode ? props.classBreakMode : ClassBreakMode.custom
    // 更新分段间隔数
    state.classBreakStep = props.classBreakMode ? props.classBreakStep : 1000
    // 更新分段信息编辑参数
    const _rendererBack = state.renderer
    if (_rendererBack) {
      state.renderer.classBreakInfos.forEach(classBreakInfo => {
        const { classBreakInfos } = _rendererBack
        for (let index = 0; index < classBreakInfos.length; index++) {
          if (
            classBreakInfo.minValue === classBreakInfos[index].minValue &&
            classBreakInfo.maxValue === classBreakInfos[index].maxValue
          ) {
            classBreakInfo.isEdit = classBreakInfos[index].isEdit
            classBreakInfo.isEditSymbol = classBreakInfos[index].isEditSymbol
          }
        }
      })
    }
    // 更新不同几何类型支持的符号类型
    state.supportSymbolTypes = []
    switch (props.geometryType) {
      case GeometryType.polygon:
        state.supportSymbolTypes = [
          {
            value: SymbolType.simpleFill,
            name: '简单填充符号'
          },
          {
            value: SymbolType.pictureFill,
            name: '图片填充符号'
          }
        ]
        break
      case GeometryType.point:
        state.supportSymbolTypes = [
          {
            value: SymbolType.simpleMarker,
            name: '简单Marker符号'
          },
          {
            value: SymbolType.pictureMarker,
            name: '图片Marker符号'
          },
          {
            value: SymbolType.test,
            name: '文本符号'
          },
          {
            value: SymbolType.mapgisText,
            name: 'MapGIS文本符号'
          }
        ]
        break
      case GeometryType.lineString:
        state.supportSymbolTypes = [
          {
            value: SymbolType.simpleLine,
            name: '简单线符号'
          }
        ]
        break

      default:
        break
    }
  }

  /**
   * 发送更新渲染器事件
   */
  const _changeRenderer = () => {
    emit('change', { renderer: zondy.renderer.ClassBreakRenderer.fromJSON(state.renderer) })
  }

  /**
   * 修改默认符号类型
   * @param {String} type 符号类型
   */
  const _changeDefaultSymbolType = (type: string) => {
    state.renderer.defaultSymbol = zondy.symbol.Symbol.fromJSON({
      type
    })
    _changeRenderer()
  }

  /**
   * 修改默认符号，并更新渲染器对象
   * @param {any} payload 符号类型
   * @param {any} [payload.symbol] 符号对象
   */
  const _defaultSymbolChanged = (payload: any) => {
    state.renderer.defaultSymbol = payload.symbol
    _changeRenderer()
  }

  /**
   * 修改分段参数中的符号类型
   * @param {String} type 符号类型
   * @param {any} classBreakInfo 分段参数对象
   */
  const _changeSymbolType = (type: string, classBreakInfo: any) => {
    classBreakInfo.symbol = zondy.symbol.Symbol.fromJSON({
      type
    })
  }

  /**
   * 修改分段参数中的符号，并更新渲染器对象
   * @param {Object} payload 符号类型
   * @param {any} [payload.symbol] 符号对象
   * @param {any} classBreakInfo 分段参数对象
   */
  const _symbolChanged = (payload: any, classBreakInfo: any) => {
    classBreakInfo.symbol = payload.symbol
    _changeRenderer()
  }

  /**
   * 修改分段参数符号的编辑状态
   * @param {any} classBreakInfo 分段参数对象
   */
  const _editSymbol = (classBreakInfo: any) => {
    const { isEditSymbol } = classBreakInfo
    state.renderer.classBreakInfos.forEach(info => {
      info.isEditSymbol = false
    })
    classBreakInfo.isEditSymbol = !isEditSymbol
  }

  /**
   * 删除分段专题图参数
   * @param {any} classBreakInfo 要删除的classBreakInfo对象
   */
  const _deleteInfo = (classBreakInfo: any) => {
    const { classBreakInfos } = state.renderer
    for (let index = 0; index < classBreakInfos.length; index++) {
      if (
        classBreakInfo.minValue === classBreakInfos[index].minValue &&
        classBreakInfo.maxValue === classBreakInfos[index].maxValue
      ) {
        classBreakInfos.splice(index, 1)
        break
      }
    }
    state.classBreakLength = classBreakInfos.length
    _changeRenderer()
  }

  /**
   * 添加分段信息
   */
  const _addInfo = () => {
    state.renderer.classBreakInfos.push({
      minValue: 0,
      maxValue: 0,
      isEdit: true,
      isEditSymbol: true,
      symbol: state.renderer.defaultSymbol
    })
  }

  /**
   * 编辑分段信息
   * @param {any} classBreakInfo 分段参数对象
   */
  const _editInfo = (classBreakInfo: any) => {
    // 分段范围的最小值不能大于等于最大值
    if (classBreakInfo.minValue >= classBreakInfo.maxValue) {
      message.warning('分段范围的最小值不能大于等于最大值！')
    }
    // 分段范围的最小值和最大值不能在已存在的范围中
    else {
      let _isInBreak = false
      const { classBreakInfos } = state.renderer
      for (let index = 0; index < classBreakInfos.length - 1; index++) {
        // id不同进行比较
        if (classBreakInfo.id !== classBreakInfos[index].id) {
          if (
            classBreakInfos[index].minValue <= classBreakInfo.minValue &&
            classBreakInfo.minValue <= classBreakInfos[index].maxValue
          ) {
            message.warning('分段范围的最小值不能再已存在的范围中！')
            _isInBreak = true
            break
          }
          if (
            classBreakInfos[index].minValue <= classBreakInfo.maxValue &&
            classBreakInfo.maxValue <= classBreakInfos[index].maxValue
          ) {
            message.warning('分段范围的最大值不能再已存在的范围中！')
            _isInBreak = true
            break
          }
        }
        // id相同，不再进行范围比较
        else {
          break
        }
      }
      // 数据正确，更新渲染器参数
      if (!_isInBreak) {
        classBreakInfo.isEdit = false
        classBreakInfo.isEditSymbol = false
        state.classBreakLength = classBreakInfos.length
        _changeRenderer()
      }
    }
  }

  /**
   * 修改分段模式
   */
  const _changeClassBreakMode = () => {
    const classBreakInfos = []
    switch (state.classBreakMode) {
      case ClassBreakMode.ascending:
        for (let index = 0; index < state.classBreakLength; index++) {
          classBreakInfos.push({
            minValue: index * state.classBreakStep,
            maxValue: (index + 1) * state.classBreakStep,
            symbol: state.renderer.defaultSymbol
          })
        }
        state.renderer.classBreakInfos = classBreakInfos
        break
      case ClassBreakMode.descending:
        for (let index = state.classBreakLength; index > 0; index--) {
          classBreakInfos.push({
            minValue: (index - 1) * state.classBreakStep,
            maxValue: index * state.classBreakStep,
            symbol: state.renderer.defaultSymbol
          })
        }
        state.renderer.classBreakInfos = classBreakInfos
        break
      default:
        break
    }
    emit('classBreakModeChange', {
      renderer: state.renderer,
      classBreakMode: state.classBreakMode,
      classBreakLength: state.classBreakLength,
      classBreakStep: state.classBreakStep
    })
  }

  // 状态数据
  const state = reactive({
    // 渲染器JSON对象
    renderer: null,
    // 支持的符号类型数组
    supportSymbolTypes: [],
    // 是否开始编辑分段符号样式
    isEditClassBreakSymbol: false,
    // 分段数
    classBreakLength: props.classBreakLength,
    // 分段模式
    classBreakMode: props.classBreakMode,
    // 分段间隔数
    classBreakStep: props.classBreakStep
  })

  /**
   * 初始化组件
   */
  onBeforeMount(() => {
    _init(props.renderer)
  })

  /**
   * 将zondy.Color转为RGBA字符串
   * @param {Object} color zondy.Color对象
   * @return {String} RGBA字符串
   */
  const _toCssRGBAString = (color: object): string => {
    return zondy.Color.fromJSON(color).toCssRGBAString()
  }

  // 监听renderer的变化
  watch(
    () => props.renderer,
    renderer => {
      _init(renderer)
    }
  )

  // 监听classBreakLength的变化
  watch(
    () => props.classBreakLength,
    classBreakLength => {
      state.classBreakLength = classBreakLength
    }
  )

  // 监听classBreakMode的变化
  watch(
    () => props.classBreakMode,
    classBreakMode => {
      state.classBreakMode = classBreakMode
    }
  )

  // 监听classBreakStep的变化
  watch(
    () => props.classBreakStep,
    classBreakStep => {
      state.classBreakStep = classBreakStep
    }
  )

  return {
    ...toRefs(state),
    ClassBreakMode,
    _toCssRGBAString,
    _changeDefaultSymbolType,
    _editSymbol,
    _defaultSymbolChanged,
    _changeRenderer,
    _deleteInfo,
    _addInfo,
    _editInfo,
    _changeClassBreakMode,
    _changeSymbolType,
    _symbolChanged
  }
}
