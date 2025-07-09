import { reactive, toRefs, onMounted } from 'vue'
import type { SetupContext } from 'vue'
import type { GradientColorSelectProps, GradientColorSelectEmits, GradientColorOption } from './types'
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
    // 解析颜色字符串
    const hexColors = colorStr.split(',').map(c => c.trim().replace(/^#/, ''))

    if (hexColors.length < 2 && count !== 1) {
      throw new Error('至少需要两个颜色来生成序列')
    }

    // 特殊情况处理: 当只需要一个颜色时
    if (count === 1) {
      const firstHex = hexColors[0]
      let normalizedHex = firstHex
      if (firstHex.length === 3) {
        normalizedHex = firstHex
          .split('')
          .map(c => c + c)
          .join('')
      }
      const bigint = parseInt(normalizedHex, 16)
      return [`rgba(${(bigint >> 16) & 255}, ${(bigint >> 8) & 255}, ${bigint & 255}, ${opacity.toFixed(2)})`]
    }

    // 将 hex 转为 r,g,b 对象
    const rgbColors = hexColors.map(hex => {
      let normalizedHex = hex
      if (hex.length === 3) {
        // Handle shorthand hex colors like #abc
        normalizedHex = hex
          .split('')
          .map(c => c + c)
          .join('')
      }
      const bigint = parseInt(normalizedHex, 16)
      return {
        r: (bigint >> 16) & 255,
        g: (bigint >> 8) & 255,
        b: bigint & 255
      }
    })

    // 生成渐变色序列
    const result = []
    for (let i = 0; i < count; i++) {
      const ratio = i / (count - 1)
      const fromIndex = Math.floor(ratio * (rgbColors.length - 1))
      const toIndex = Math.ceil(ratio * (rgbColors.length - 1))
      const blend = ratio * (rgbColors.length - 1) - fromIndex

      const from = rgbColors[fromIndex]
      const to = rgbColors[toIndex]

      const r = Math.round(from.r + (to.r - from.r) * blend)
      const g = Math.round(from.g + (to.g - from.g) * blend)
      const b = Math.round(from.b + (to.b - from.b) * blend)

      result.push(`rgba(${r}, ${g}, ${b}, ${opacity.toFixed(2)})`)
    }

    return result
  }

  function handleColorsChange(colors: string, isAuto) {
    emit('update:colors', colors)
    emit('change', colors, isAuto)
  }

  return { ...toRefs(state), generateColorSequence, handleColorsChange }
}
