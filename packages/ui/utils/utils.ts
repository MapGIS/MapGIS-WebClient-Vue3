import tinycolor from 'tinycolor2'

/**
 * @description 生成UUID字符串
 */
export function uuid() {
  let d = new Date().getTime()
  if (typeof performance !== 'undefined' && performance.now) {
    d += performance.now()
  }
  const uuidStr = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (d + Math.random() * 16) % 16 | 0
    d = Math.floor(d / 16)
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
  return uuidStr
}

/**
 * 颜色转rgba字符串形式
 *
 * @param color 颜色
 * @returns rgba字符串
 */

export function toRgbaString(color) {
  const c = tinycolor(color)
  const rgb = c.toRgb()

  return `rgba(${rgb.r},${rgb.g},${rgb.b},${rgb.a})`
}

/**
 * 颜色指定透明度并转rgba字符串形式
 *
 * @param color 颜色
 * @returns rgba字符串
 */

export function toRgbaStringWithAlpha(color, alpha) {
  const c = tinycolor(color).setAlpha(alpha)
  const rgb = c.toRgb()

  return `rgba(${rgb.r},${rgb.g},${rgb.b},${rgb.a})`
}

/**
 * 根据逗号分隔的 hex 颜色字符串生成渐变色序列
 * @param {string} colorStr - 如 "#FF0000, #00FF00, #0000FF"
 * @param {number} opacity - 不透明度 (0.0 ~ 1.0)
 * @param {number} count - 生成的颜色数量
 * @returns {string[]} 包含 count 个 rgba 颜色的数组
 */
export function generateColorSequence(colorStr, opacity = 1.0, count = 10) {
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

/**
 * 获取图片的宽高（支持 URL、Base64、SVG、Blob）
 * @param {string | File | Blob} imageSource
 * @returns {Promise<{width: number, height: number}>}
 */
export function getImageDimensions(imageSource) {
  return new Promise((resolve, reject) => {
    const img = new Image()

    if (typeof imageSource === 'string') {
      // URL、Base64、SVG字符串
      img.src = imageSource
    } else if (imageSource instanceof Blob || (typeof File !== 'undefined' && imageSource instanceof File)) {
      // File 或 Blob
      img.src = URL.createObjectURL(imageSource)
    } else {
      reject(new Error('Unsupported image source type.'))
      return
    }

    img.onload = () => {
      const { naturalWidth: width, naturalHeight: height } = img
      URL.revokeObjectURL(img.src) // 清理内存
      resolve({ width, height })
    }

    img.onerror = err => {
      URL.revokeObjectURL(img.src) // 清理
      reject(new Error('Failed to load image: ' + err))
    }
  })
}

/**
 * 读取 CSS 自定义属性的值
 * @param {string} variableName - 变量名（带 --，如 '--main-color'）
 * @param {HTMLElement} [element=document.documentElement] - 获取变量的元素，默认为 :root
 * @returns {string} 返回变量的值（已去除首尾空格）
 */
export function getCSSVar(variableName, element = document.documentElement) {
  const value = getComputedStyle(element).getPropertyValue(variableName).trim()
  return value
}

/**
 * @param {string} url
 * @returns {Boolean}
 */
export function validURL(url) {
  // 定义正则表达式
  const urlPattern = new RegExp(
    '^(https?://)' + // HTTP 或 HTTPS
      '(?:' + // 开始非捕获组
      '(?:[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?\\.)+[A-Z]{2,6}\\.?' + // 域名
      '|(?:\\d{1,3}\\.){3}\\d{1,3}' + // IP 地址
      '|localhost' + // 本地地址
      ')' + // 结束非捕获组
      '(?::\\d+)?' + // 可选端口
      '(?:/?|[/?]\\S+)$', // 可选路径
    'i' // 忽略大小写
  )
  // const reg = /^([hH][tT]{2}[pP]|[hH][tT]{2}[pP][sS]):\/\/[\S]+$/
  return urlPattern.test(url)
}
