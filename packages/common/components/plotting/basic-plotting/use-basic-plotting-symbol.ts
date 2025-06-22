import { computed, onMounted, reactive, toRefs, watch } from 'vue'
import type { SetupContext } from 'vue'
import { symbolSelectMap, symbolShapeMap } from './types'
import type { BasicPlottingSymbolEmits, BasicPlottingSymbolProps } from './types'

export const useBasicPlottingSymbol = (
  props: BasicPlottingSymbolProps,
  emit: SetupContext<BasicPlottingSymbolEmits>['emit']
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.

  const state = reactive({
    // 当前选中的符号类别
    symbolType: '',
    isSymbolSelect: false
  })

  /**
   * 当前符号类别的选项列表
   */
  const currentSymbolOptions = computed(() => symbolSelectMap[props.activeId])

  /**
   * 当前符号类别对应的不同样式列表
   */
  const currentShapeTypeList = computed(() => symbolShapeMap[state.symbolType])

  /**
   * 设置符号类别
   */
  watch(() => props.activeId, _setSymbolType)

  onMounted(() => _setSymbolType())

  /**
   * 选中符号样式后的emit
   */
  function handleSelectSymbol(style: string) {
    if (props.sketchSymbol.style === style) {
      return
    }
    emit('selectSymbol', style)
  }

  /**
   * 打开符号编辑页面
   */
  function openEditPage() {
    emit('openEdit')
    toggleSelectSymbolShow(false)
  }

  /**
   * 切换是否显示符号选择页
   */
  function toggleSelectSymbolShow(isShow: boolean) {
    emit('toggleShow', isShow)
  }

  /**
   * 设置符号样式类型
   */
  function _setSymbolType() {
    state.symbolType = props.sketchSymbol?.type
  }

  return {
    ...toRefs(state),
    currentSymbolOptions,
    currentShapeTypeList,
    handleSelectSymbol,
    openEditPage,
    toggleSelectSymbolShow
  }
}
