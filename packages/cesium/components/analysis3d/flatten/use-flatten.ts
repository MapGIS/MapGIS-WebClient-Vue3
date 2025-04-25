import { reactive, toRefs, onUnmounted, watch, computed } from 'vue'
import type { SetupContext } from 'vue'
import type { FlattenProps, FlattenEmits } from './types'
import { useScene } from '@mapgis/client-vue-cesium-hooks'
import type { Layer } from '@mapgis/client-vue-common-utils'
import { getCartesian3FromDegrees } from '@mapgis/client-vue-cesium-utils'
import { useSketchEditor, useLayers } from '@mapgis/client-vue-common-hooks'

export const useFlatten = (props: FlattenProps, emit: SetupContext<FlattenEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the emit' variable starts being actually used in the future, please remove them.
  void emit

  const { sceneView, Cesium, viewer, zondy } = useScene()
  const { layerList, getInnerLayer, getLayerById } = useLayers(sceneView)
  const { addPolygon, asyncDrawWrapper, removeAllDraw, stopDraw } = useSketchEditor(sceneView, 'cesium')

  // 状态数据
  const state = reactive({
    flattenHeight: props.flattenHeight,
    flattenWithId: props.flattenWithId,
    selectLayerIds: [],
    isFlattenTerrain: true
  })

  // 当前模型压平分析对象
  let currentModelFlattenAnalysis = null
  // 当前地形压平分析对象
  let currentTerrainFlattenAnalysis = null

  // 可以进行压平的图层列表
  const flattenLayers = computed(() => {
    return layerList.value.filter((layer: Layer) => ['m3d-cache'].includes(layer.type))
  })

  /**
   * @description 剔除不在图层列表中的图层
   */
  watch(
    () => flattenLayers.value,
    (value: Layer[]) => {
      const flattenLayerIds = value.map((layer: Layer) => layer.id)
      state.selectLayerIds = state.selectLayerIds.filter((id: string) => flattenLayerIds.includes(id))
    },
    {
      immediate: true
    }
  )

  onUnmounted(() => {
    // 还原压平分析
    clear()
    // 清除压平分析对象
    _destoryAnalysis()
  })

  /**
   * 开始分析
   */
  async function analysis() {
    const geometry = await asyncDrawWrapper(addPolygon)
    const coordinates = geometry.coordinates[0] as [number, number, number][]
    // 将经纬度坐标转为笛卡尔
    const cartesian3 = getCartesian3FromDegrees(Cesium, coordinates)
    const innerLayers = []
    state.selectLayerIds.forEach((id: string) => {
      const layer = getLayerById(id)
      innerLayers.push(getInnerLayer(layer))
    })

    removeAllDraw()
    // 如果有模型图层
    if (innerLayers.length) {
      currentModelFlattenAnalysis = _createAnalysis('m3d-cache')
      currentModelFlattenAnalysis.modelFlatten(cartesian3, state.flattenHeight, state.flattenWithId, innerLayers)
    }

    // 如果开启了地形压平
    if (state.isFlattenTerrain) {
      currentTerrainFlattenAnalysis = _createAnalysis('terrain')
      currentTerrainFlattenAnalysis.terrainFlatten(cartesian3, state.flattenHeight)
    }
  }

  /**
   * 还原压平分析
   */
  function clear() {
    stopDraw()
    currentModelFlattenAnalysis?.removeModelFlatten()
    currentTerrainFlattenAnalysis?.removeTerrainFlatten()
  }

  /**
   * 创建压平分析对象
   * @returns 分析对象
   */
  function _createAnalysis(type: 'm3d-cache' | 'terrain') {
    if (type === 'm3d-cache') {
      // 模型图层
      return new Cesium.FlattenTool(viewer.scene)
    } else {
      // 地形图层
      return new zondy.cesium.TerrainAnalyse(viewer, {})
    }
  }

  /**
   * 销毁分析对象
   */
  function _destoryAnalysis() {
    if (currentModelFlattenAnalysis) {
      currentModelFlattenAnalysis = null
    }
    if (currentTerrainFlattenAnalysis) {
      currentTerrainFlattenAnalysis = null
    }
  }

  return {
    ...toRefs(state),
    currentModelFlattenAnalysis,
    currentTerrainFlattenAnalysis,
    flattenLayers,
    analysis,
    clear
  }
}
