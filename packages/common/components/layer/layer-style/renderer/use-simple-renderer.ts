import { reactive, toRefs, watch, onBeforeMount } from 'vue'
import type { SetupContext } from 'vue'
import type { SimpleRendererEmits, SimpleRendererProps } from '../types'
import { useView } from '@mapgis/webclient-vue3-common-hooks'

export const useSimpleRenderer = (props: SimpleRendererProps, emit: SetupContext<SimpleRendererEmits>['emit']) => {
  void props
  void emit

  const { zondy } = useView()
  const { SymbolType, GeometryType } = zondy.enum

  /**
   * 符号改变事件
   * @param {Object} payload
   * @param {any} [payload.symbol] 符号对象
   */
  const _symbolChanged = (payload: { symbol?: any }) => {
    const renderer = zondy.renderer.SimpleRenderer.fromJSON(state.renderer)
    renderer.symbol = payload.symbol
    emit('change', { renderer })
  }

  /**
   * 初始化组件
   * @param {any} renderer 统一渲染器JSON对象或者common库的统一渲染器对象
   */
  const _init = (renderer: any) => {
    renderer = renderer || {}
    state.renderer = zondy.renderer.SimpleRenderer.fromJSON(renderer)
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
   * 修改符号类型
   * @param {String} type 符号类型
   */
  const _changeSymbolType = (type: string) => {
    state.renderer.symbol = zondy.symbol.Symbol.fromJSON({
      type: type
    })
  }

  // 状态数据
  const state = reactive({
    pictureUrl: null,
    // 渲染器JSON对象
    renderer: null,
    // 支持的符号类型数组
    supportSymbolTypes: []
  })

  // 监听renderer的变化
  watch(
    () => props.renderer,
    renderer => {
      _init(renderer)
    }
  )

  // 初始化组件
  onBeforeMount(() => {
    _init(props.renderer)
  })

  return {
    ...toRefs(state),
    _symbolChanged,
    _changeSymbolType
  }
}
