import { reactive, shallowReactive, toRefs, onUnmounted, watch, computed, onDeactivated } from 'vue'
import type { SetupContext } from 'vue'
import type { FlattenProps, FlattenEmits } from './types'
import { useScene } from '@mapgis/webclient-vue3-cesium-hooks'
import type { Layer } from '@mapgis/webclient-vue3-common-utils'
import { getCartesian3FromDegrees } from '@mapgis/webclient-vue3-cesium-utils'
import { useSketchEditor, useLayers } from '@mapgis/webclient-vue3-common-hooks'

export const useFlatten = (props: FlattenProps, emit: SetupContext<FlattenEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the emit' variable starts being actually used in the future, please remove them.
  void emit

  const { sceneViewCesium, Cesium, viewer, zondy } = useScene()
  const { layerList, getInnerLayer, getLayerById } = useLayers(sceneViewCesium)
  const viewState = shallowReactive({
    view: sceneViewCesium,
    engine: 'cesium'
  })
  const { addPolygon, asyncDrawWrapper, removeAllDraw, stopDraw } = useSketchEditor(viewState)
  const { LayerType } = zondy.enum

  // 状态数据
  const state = reactive({
    flattenHeight: props.flattenHeight,
    flattenMode: props.flattenMode,
    selectLayerIds: [],
    isFlattenTerrain: true
  })

  // 当前模型压平分析对象
  let currentModelFlattenAnalysis = null
  // 当前地形压平分析对象
  let currentTerrainFlattenAnalysis = null
  // 压平范围
  let flattenPolygon = null

  // 可以进行压平的图层列表
  const flattenLayers = computed(() => {
    const filterLayerList = layerList.value.filter((layer: Layer) => {
      if (layer.type === LayerType.M3DModelCache) {
        const m3dLayer = getLayerById(layer.id)
        const innerLayer = getInnerLayer(m3dLayer)

        return innerLayer?.version === '1.0' || innerLayer?.version === '2.0'
      }
      return layer.type === LayerType.cesium3DTilesModelCache
    })

    return filterLayerList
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
    clearState()
    // 清除压平分析对象
    _destroyAnalysis()
  })

  onDeactivated(() => {
    clearState()
  })

  /**
   * 开始分析
   */
  async function analysis() {
    // 先清除压平
    clearState()

    const geometry = await asyncDrawWrapper(addPolygon)
    const coordinates = geometry.coordinates[0] as [number, number, number][]
    // 将经纬度坐标转为笛卡尔，形成压平多边形范围
    flattenPolygon = getCartesian3FromDegrees(Cesium, coordinates)
    const innerLayers = []

    state.selectLayerIds.forEach((id: string) => {
      const layer = getLayerById(id)
      innerLayers.push(getInnerLayer(layer))
    })

    removeAllDraw()

    // 如果有模型图层
    if (innerLayers.length) {
      if (currentModelFlattenAnalysis === null) {
        currentModelFlattenAnalysis = _createAnalysis('m3d-cache')
      }

      currentModelFlattenAnalysis.modelFlatten(
        flattenPolygon,
        state.flattenHeight,
        state.flattenMode === 'global',
        innerLayers
      )
    }

    // 如果开启了地形压平
    if (state.isFlattenTerrain) {
      if (currentTerrainFlattenAnalysis === null) {
        currentTerrainFlattenAnalysis = _createAnalysis('terrain')
      }

      currentTerrainFlattenAnalysis.terrainFlatten(flattenPolygon, state.flattenHeight)
    }
  }

  /**
   * 还原压平分析
   */
  function clearState() {
    // 停止绘制
    stopDraw()
    flattenPolygon = null

    // 移除压平效果
    currentModelFlattenAnalysis?.removeModelFlatten()
    currentTerrainFlattenAnalysis?.removeTerrainFlatten()
  }

  /**
   * 切换地形压平后动态压平
   */
  function handleTerrainFlattenChange(flattenTerrain) {
    if (currentTerrainFlattenAnalysis && flattenPolygon !== null) {
      if (flattenTerrain) {
        // 开启地形压平
        currentTerrainFlattenAnalysis.terrainFlatten(flattenPolygon, state.flattenHeight)
      } else {
        // 关闭地形压平
        currentTerrainFlattenAnalysis.removeTerrainFlatten()
      }
    }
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
  function _destroyAnalysis() {
    if (currentModelFlattenAnalysis) {
      currentModelFlattenAnalysis = null
    }
    if (currentTerrainFlattenAnalysis) {
      currentTerrainFlattenAnalysis = null
    }
  }

  return {
    ...toRefs(state),
    flattenLayers,
    handleTerrainFlattenChange,
    analysis,
    clearState
  }
}
