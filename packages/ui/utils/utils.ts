import tinycolor from 'tinycolor2'

/**
 * @description 生成UUID字符串
 */
export function uuid() {
  let d = new Date().getTime()
  if (window.performance && typeof window.performance.now === 'function') {
    d += performance.now()
  }
  const UuidStr = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (d + Math.random() * 16) % 16 | 0
    d = Math.floor(d / 16)
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
  return UuidStr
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
