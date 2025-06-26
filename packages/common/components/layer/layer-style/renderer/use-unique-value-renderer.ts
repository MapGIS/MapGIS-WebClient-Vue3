import { reactive, toRefs, watch, onBeforeMount } from 'vue'
import type { SetupContext } from 'vue'
import type { UniqueValueRendererProps, UniqueValueRendererEmits } from '../types'
import { useView } from '@mapgis/webclient-vue3-common-hooks'

export const useUniqueValueRenderer = (
  props: UniqueValueRendererProps,
  emit: SetupContext<UniqueValueRendererEmits>['emit']
) => {
  void props
  void emit

  const { zondy } = useView()
  const { SymbolType, GeometryType } = zondy.enum

  /**
   * 发送更新渲染器事件
   */
  const _changeRenderer = () => {
    emit('change', { renderer: zondy.renderer.UniqueValueRenderer.fromJSON(state.renderer) })
  }

  /**
   * 修改默认符号类型
   * @param {String} type 符号类型
   */
  const _changeDefaultSymbolType = (type: string) => {
    state.renderer.defaultSymbol = zondy.symbol.Symbol.fromJSON({
      type: type
    })
  }

  /**
   * 修改默认符号
   * @param {Object} payload
   * @param {any} [payload.symbol] 符号对象
   */
  const _changeDefaultSymbol = payload => {
    state.renderer.defaultSymbol = payload.symbol
    _changeRenderer()
  }

  /**
   * 将zondy.Color转为RGBA字符串
   * @param {Object} color zondy.Color对象
   * @return {String} RGBA字符串
   */
  const _toCssRGBAString = (color: object): string => {
    return zondy.Color.fromJSON(color).toCssRGBAString()
  }

  /**
   * 删除单值专题图参数
   * @param {value} value 要删除的info对应的字段值
   */
  const _deleteInfo = value => {
    const { uniqueValueInfos } = state.renderer
    for (let index = 0; index < uniqueValueInfos.length; index++) {
      if (uniqueValueInfos[index].value === value) {
        uniqueValueInfos.splice(index, 1)
        break
      }
    }
    _changeRenderer()
  }

  /**
   * 添加单值专题图参数
   */
  const _addInfo = () => {
    function generateUUID() {
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        var r = (Math.random() * 16) | 0,
          v = c === 'x' ? r : (r & 0x3) | 0x8
        return v.toString(16)
      })
    }
    state.renderer.uniqueValueInfos.push({
      id: generateUUID(),
      value: '',
      symbol: zondy.symbol.Symbol.fromJSON(state.renderer.defaultSymbol),
      isEdit: true
    })
  }

  /**
   * 保存单值专题图参数
   */
  const _saveInfo = info => {
    info.isEdit = false
    _changeRenderer()
  }

  /**
   * 符号改变事件
   * @param {Object} payload
   * @param {any} [payload.symbol] 符号对象
   * @param {any} info 单值专题图参数对象
   */
  const _symbolChanged = (payload: { symbol?: any }, info: any) => {
    info.symbol = payload.symbol
    _changeRenderer()
  }

  /**
   * 初始化组件
   * @param {any} renderer 单值渲染器JSON对象或者common库的单值渲染器对象
   */
  const _init = (renderer: any) => {
    renderer = renderer || {}
    state.renderer = zondy.renderer.UniqueValueRenderer.fromJSON(renderer)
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

  // 状态数据
  const state = reactive({
    // 渲染器JSON对象
    renderer: null,
    // 支持的符号类型数组
    supportSymbolTypes: [],
    // 当前要编辑的字段值
    editFieldValue: null
  })

  // 监听renderer的变化
  watch(
    () => props.renderer,
    renderer => {
      _init(renderer)
    }
  )

  /**
   * 初始化组件
   */
  onBeforeMount(() => {
    _init(props.renderer)
  })

  return {
    ...toRefs(state),
    SymbolType,
    _changeDefaultSymbolType,
    _toCssRGBAString,
    _deleteInfo,
    _addInfo,
    _saveInfo,
    _symbolChanged,
    _changeDefaultSymbol
  }
}
