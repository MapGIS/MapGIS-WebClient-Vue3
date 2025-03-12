import { computed } from 'vue'
import type { SetupContext } from 'vue'
import type { RowFlexProps, RowFlexEmits } from './types'

export const useRowFlex = (props: RowFlexProps, emit: SetupContext<RowFlexEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'props' and 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const isVertical = computed(() => {
    return props.type === 'vertical'
  })

  const isColon = computed(() => {
    return (isVertical.value ? false : props.colon) ? '：' : ''
  })

  const labelSpan = computed(() => {
    return isVertical.value ? 24 : props.span[0]
  })

  const contentSpan = computed(() => {
    return isVertical.value ? 24 : props.span[1]
  })

  const labelStyle = computed(() => {
    let style: { textAlign: string; width?: string } = {
      textAlign: props.labelAlign
    }
    if (props.labelWidth) {
      style = {
        ...style,
        width: `${props.labelWidth}px`
      }
    }
    return style
  })

  const contentStyle = computed(() => {
    let style: { textAlign: string; flex?: number } = {
      textAlign: props.contentAlign
    }
    if (props.labelWidth) {
      style = {
        ...style,
        flex: 1
      }
    }
    return style
  })

  return { isVertical, isColon, labelSpan, contentSpan, labelStyle, contentStyle }
}
