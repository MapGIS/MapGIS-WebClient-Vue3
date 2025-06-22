import { computed, onMounted, reactive, toRefs, watch } from 'vue'
import type { SetupContext } from 'vue'
import { featureMap, FeatureEnum } from './types'
import type { BasicPlottingEditEmits, BasicPlottingEditProps } from './types'

export const useBasicPlottingEdit = (
  props: BasicPlottingEditProps,
  emit: SetupContext<BasicPlottingEditEmits>['emit']
) => {
  const state = reactive({
    // 要素名称
    featureName: '',
    // 要素类型
    featureType: ''
  })

  /**
   * 根据不同传参设置当前symbol
   * 1. 传的是要素feature，说明是编辑要素样式
   * 2. sketchSymbol， 说明是改变草图编辑器的样式
   */
  const currentSymbol = computed(() => {
    if (props.feature) {
      return props.feature.symbol
    }
    return props.sketchSymbol
  })

  /**
   * 要素名称改变后emit
   */
  watch(
    () => state.featureName,
    () => emit('changeFeatureName', state.featureName)
  )

  /**
   * 当前编辑要素改变后,设置要素名称
   */
  watch(() => props.feature?.id, _setInitialFeatureName)

  /**
   * 设置默认要素名称
   */
  onMounted(() => _setInitialFeatureName())

  function goBack() {
    emit('goBack', false)
  }

  /**
   * 符号样式改变后emit
   */
  function handleSymbolChange({ symbol }) {
    const { feature } = props
    emit('symbolChange', { symbol, featureType: feature?.geometry?.type })
  }

  /**
   * 设置默认要素名称
   */
  function _setInitialFeatureName() {
    const { feature } = props
    if (!feature) {
      return
    }

    let type
    type = featureMap[feature.geometry.type].type

    if (feature.geometry.type === FeatureEnum.Point && feature.symbol.type === FeatureEnum.Text) {
      type = featureMap[feature.symbol.type].type
    }

    state.featureName = type
    state.featureType = type

    if (feature.attributes?.featureName) {
      state.featureName = feature.attributes.featureName
    }
  }

  return { ...toRefs(state), currentSymbol, goBack, handleSymbolChange }
}
