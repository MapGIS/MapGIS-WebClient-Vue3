import {} from 'vue'
import type { SetupContext } from 'vue'
import type { ColorPickPanelProps, ColorPickPanelEmits } from './types'

export const useColorPickPanel = (props: ColorPickPanelProps, emit: SetupContext<ColorPickPanelEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'props' variable starts being actually used in the future, please remove them.
  void props

  function inputChange(color) {
    emit('change', color)
    emit('update:color', props.disableAlpha ? color.hex : color.hex8)
  }

  return { inputChange }
}
