import { reactive, toRefs, onMounted } from 'vue'
import type { SetupContext } from 'vue'
import type { GradientColorSelectProps, GradientColorSelectEmits, GradientColorOption } from './types'
import { generateColorSequence as generateColorSequenceUtil } from '@mapgis/webclient-vue3-ui-utils'
import defaultColorsOptions from './default-colors'

export const useGradientColorSelect = (
  props: GradientColorSelectProps,
  emit: SetupContext<GradientColorSelectEmits>['emit']
) => {
  const state = reactive({
    colorsOptions: props.colorsOptions as GradientColorOption[]
  })

  // 初始化默认的测量功能项
  if (!state.colorsOptions || state.colorsOptions.length === 0) {
    state.colorsOptions = [...defaultColorsOptions]
  }

  onMounted(() => {
    // 如果一开始没有传，直接赋值第一个渐变颜色
    if (props.colors === '') {
      handleColorsChange(state.colorsOptions[0].colors, true)
    }
  })

  /**
   * 根据逗号分隔的 hex 颜色字符串生成渐变色序列
   * @param {string} colorStr - 如 "#FF0000, #00FF00, #0000FF"
   * @param {number} opacity - 不透明度 (0.0 ~ 1.0)
   * @param {number} count - 生成的颜色数量
   * @returns {string[]} 包含 count 个 rgba 颜色的数组
   */
  function generateColorSequence(colorStr, opacity = 1.0, count = 10) {
    return generateColorSequenceUtil(colorStr, opacity, count)
  }

  function handleColorsChange(colors: string, isAuto) {
    emit('update:colors', colors)
    emit('change', colors, isAuto)
  }

  return { ...toRefs(state), generateColorSequence, handleColorsChange }
}
