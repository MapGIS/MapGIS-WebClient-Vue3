import { ref, computed, useSlots } from 'vue'
import type { SetupContext } from 'vue'
import tinycolor from 'tinycolor2'
import type { ColorPickerProps, ColorPickerEmits } from './types'

export const useColorPicker = (props: ColorPickerProps, emit: SetupContext<ColorPickerEmits>['emit']) => {
  const slots = useSlots()
  const visible = ref(false)
  const defaultColor = ref(props.color)

  const pickColor = computed({
    get() {
      return props.color
    },
    set(val) {
      emit('update:color', val)
    }
  })

  const hasAddonBefore = computed(() => {
    return (props.addonBefore && props.addonBefore.length > 0) || (slots && slots.addonBefore)
  })

  function onColorChange(val) {
    getPickColor(val)
    emit('change', val)
  }

  // 颜色拾取器选中事件回调
  function getPickColor(val) {
    // pickColor should reflect the configured colorFormat so UI shows desired format
    pickColor.value =
      props.colorFormat === 'hex'
        ? colorObjectToHex(val.rgba, props.disableAlpha)
        : colorObjectToRgba(val.rgba, props.disableAlpha)
  }

  function colorObjectToRgba(rgba, disableAlpha) {
    let colorStr = ''
    if (rgba.a !== undefined) {
      colorStr = `rgba(${rgba.r}, ${rgba.g}, ${rgba.b}, ${rgba.a})`
      // 已传入disableAlpha，并且为true
      if (disableAlpha) {
        colorStr = `rgb(${rgba.r}, ${rgba.g}, ${rgba.b})`
      }
    } else {
      colorStr = `rgb(${rgba.r}, ${rgba.g}, ${rgba.b})`
    }
    return colorStr
  }

  function colorObjectToHex(colorObj, disableAlpha) {
    const c = tinycolor(colorObj)
    return disableAlpha ? c.toHexString().toUpperCase() : c.toHex8String().toUpperCase()
  }

  function handleConfirmOk() {
    visible.value = false
  }

  function handleConfirmCancel() {
    pickColor.value = defaultColor.value
    emit('change', _colorChange(defaultColor))
    visible.value = false
  }

  function _colorChange(data, oldHue?) {
    const alpha = data && data.a
    let color

    // hsl is better than hex between conversions
    if (data && data.hsl) {
      color = tinycolor(data.hsl)
    } else if (data && data.hex && data.hex.length > 0) {
      color = tinycolor(data.hex)
    } else if (data && data.hsv) {
      color = tinycolor(data.hsv)
    } else if (data && data.rgba) {
      color = tinycolor(data.rgba)
    } else if (data && data.rgb) {
      color = tinycolor(data.rgb)
    } else {
      color = tinycolor(data)
    }

    if (color && (color._a === undefined || color._a === null)) {
      color.setAlpha(alpha || 1)
    }

    const hsl = color.toHsl()
    const hsv = color.toHsv()

    if (hsl.s === 0) {
      hsv.h = hsl.h = data.h || (data.hsl && data.hsl.h) || oldHue || 0
    }

    /* --- comment this block to fix #109, may cause #25 again --- */
    // when the hsv.v is less than 0.0164 (base on test)
    // because of possible loss of precision
    // the result of hue and saturation would be miscalculated
    // if (hsv.v < 0.0164) {
    //   hsv.h = data.h || (data.hsv && data.hsv.h) || 0
    //   hsv.s = data.s || (data.hsv && data.hsv.s) || 0
    // }

    // if (hsl.l < 0.01) {
    //   hsl.h = data.h || (data.hsl && data.hsl.h) || 0
    //   hsl.s = data.s || (data.hsl && data.hsl.s) || 0
    // }
    /* ------ */

    return {
      hsl,
      hex: color.toHexString().toUpperCase(),
      hex8: color.toHex8String().toUpperCase(),
      rgba: color.toRgb(),
      hsv,
      oldHue: data.h || oldHue || hsl.h,
      source: data.source,
      a: data.a || color.getAlpha()
    }
  }
  return { defaultColor, pickColor, visible, hasAddonBefore, onColorChange, handleConfirmOk, handleConfirmCancel }
}
