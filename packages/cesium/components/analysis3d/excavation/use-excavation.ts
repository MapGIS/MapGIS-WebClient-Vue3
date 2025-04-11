import { reactive, toRefs, onUnmounted } from 'vue'
import type { SetupContext } from 'vue'
import type { ExcavationProps, ExcavationEmits } from './types'

export const useExcavation = (props: ExcavationProps, emit: SetupContext<ExcavationEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the emit' variable starts being actually used in the future, please remove them.
  void emit

  // 状态数据
  const state = reactive({
    excavateDepth: props.excavateDepth,
    terrainGroundFillImages: props.terrainGroundFillImages,
    terrainWallFillImages: props.terrainWallFillImages,
    modelFillImage: props.modelFillImage
  })

  // 如果外部传入的地形底面填充的纹理选项为空，则创建一个默认的地形底面填充的纹理选项
  if (!state.terrainGroundFillImages || state.terrainGroundFillImages.length === 0) {
    // 初始化默认的地形底面填充的纹理选项
  }

  // 如果外部传入的地形侧边填充的纹理选项为空，则创建一个默认的地形侧边填充的纹理选项
  if (!state.terrainWallFillImages || state.terrainWallFillImages.length === 0) {
    // 初始化默认的地形侧边填充的纹理选项
  }

  // 如果传入的模型封边的纹理为空，则创建一个默认的模型封边的纹理
  if (!state.modelFillImage || state.modelFillImage.trim() === '') {
    // 初始化默认的模型封边的纹理
  }

  onUnmounted(() => {
    clear()
  })

  function analysis() {}

  function clear() {}

  return { ...toRefs(state), analysis, clear }
}
