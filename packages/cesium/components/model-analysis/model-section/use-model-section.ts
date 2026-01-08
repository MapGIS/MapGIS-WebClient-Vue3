import { reactive, toRefs, onUnmounted, onMounted, computed, onDeactivated } from 'vue'
import type { SetupContext } from 'vue'
import { SectionDirectionEnum } from './types'
import type { ModelSectionProps, ModelSectionEmits } from './types'
import { useScene } from '@mapgis/webclient-vue3-cesium-hooks'
import { useLayers } from '@mapgis/webclient-vue3-common-hooks'

export const useModelSection = (
  props: ModelSectionProps,
  emit: SetupContext<ModelSectionEmits>['emit'],
  layerSelectRef
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'props' and 'emit' variable starts being actually used in the future, please remove them.
  void props
  void emit

  const { zondy, Cesium, map, viewer, sceneViewCesium } = useScene()
  const { getInnerLayer, getLayerById, getInnerLayerByParent } = useLayers(sceneViewCesium)
  const { LayerType, SubLayerType, LayerEventType } = zondy.enum

  // 状态数据
  const state = reactive({
    // 剖面生成方向
    sectionDirection: SectionDirectionEnum.Vertical,
    sectionSize: 1000,
    // 当前选中图层的id
    checkedLayerId: '',
    // 图层类型列表
    layerTypes: [LayerType.M3DModelCache, LayerType.cesium3DTilesModelCache, LayerType.IGSScene],
    // 子图层类型列表
    sublayerTypes: [SubLayerType.IGSSceneSub, SubLayerType.IGSSceneSubM3DCache]
  })

  // 绘制工具
  let drawTool = null

  // 绘制的坐标位置
  let positions

  // 是否有剖面分析结果
  let hasAnalysisResult = false

  // 当前选中图层的innerLayer
  let analysisInnerLayer

  const sectionDescription = computed(() => {
    let description = ''

    switch (state.sectionDirection) {
      case SectionDirectionEnum.Horizontal:
        description = '剖面宽度'
        break
      case SectionDirectionEnum.Vertical:
        description = '剖面深度'
        break
      default:
        break
    }

    return description
  })

  // 分析按钮是否禁用
  const isAnalysisDisabled = computed(() => !state.checkedLayerId)

  onUnmounted(() => {
    clearState()
    map.off(LayerEventType.layerUpdate, _onLayerUpdate)
  })

  onMounted(() => {
    // 监听图层的fillClip属性改变, 开启/关闭剖面封边
    map.on(LayerEventType.layerUpdate, _onLayerUpdate)
  })

  onDeactivated(() => {
    clearState()
  })

  /**
   * 更新分析图层列表
   */
  function updateLayers() {
    layerSelectRef.value?.updateLayers()
  }

  async function analysis() {
    clearState()
    _analysisWithDrawElement()
  }

  function clearState() {
    drawTool?.stopDrawing()
    drawTool = null
    positions = null
    hasAnalysisResult = false
    // 移除剖面几何
    if (analysisInnerLayer) {
      analysisInnerLayer.removeAllSectionGeometry()
    }
  }

  /**
   * 对图层选择器进行额外的筛选函数，筛选只支持M3D 2.0 及以上版本
   */
  function filterLayerCallBack(parentLayerId: string, layerId?: string) {
    const layer = getLayerById(parentLayerId)
    // 支持3D Tiles 1.0和3D Tiles 1.1版本格式
    if (layer && layer.type == LayerType.cesium3DTilesModelCache) {
      return true
    }

    // 支持M3D2.0及以上版本格式
    const innerLayer = _getInnerLayerByParentId(parentLayerId, layerId)

    return innerLayer?.version && innerLayer?.version.startsWith('2.')
  }

  /**
   * @description 获取InnerLayer
   * @param parentId 一级父节点layerid
   * @param id 自身layerid
   * @returns innerlayer
   */
  function _getInnerLayerByParentId(parentId: string, id?: string) {
    const layer = getLayerById(parentId)
    let innerLayer

    if (!id) {
      innerLayer = getInnerLayer(layer)
    } else {
      innerLayer = getInnerLayerByParent(layer, id)
      if (Array.isArray(innerLayer)) {
        innerLayer = innerLayer[0]
      }
    }

    return innerLayer
  }

  /**
   * 监听到图层的属性更新
   */
  function _onLayerUpdate(e) {
    // 监听到这些属性更改，图层会重新渲染
    const innerLayerRender = e.updateContent.find(item => ['fillClip', 'enableSection'].includes(item.name))

    if (innerLayerRender) {
      // 在里面再监听一次的原因是在这个时候，innerLayers才是能拿到的，才可以进行重新分析
      sceneViewCesium.once(LayerEventType.layerViewUpdate, data => {
        const { updateContent } = data
        const isInnerLayerRender = updateContent.find(item => ['fillClip', 'enableSection'].includes(item.name))

        if (hasAnalysisResult && isInnerLayerRender) {
          // 如果之前分析过了，那么要重新分析，因为设置剖面会重新构造图层，分析结果会消失
          _analysisWithDrawElement()
        }
      })
    }
  }

  /**
   * 设置几何剖面
   */
  function _setSectionGeometry() {
    const isHorizontal = state.sectionDirection === SectionDirectionEnum.Horizontal

    for (let i = 0; i < positions.length - 1; ++i) {
      const geom = new Cesium.SectionPlaneGeometry({
        positions: [positions[i], positions[i + 1]],
        // 设置topHeight和bottomHeight相同值，避免因向量方向导致正反面裁剪的深度不一致
        topHeight: state.sectionSize,
        bottomHeight: state.sectionSize,
        isHorizontal
      })
      // 设置只显示剖面,可以配合CuttingTool工具同时显示模型和剖面实现封边效果
      analysisInnerLayer.sectionOnly(true)
      // 向m3d图层设置剖面几何
      analysisInnerLayer.addSectionGeometry({ geometry: geom })
    }

    hasAnalysisResult = true
  }

  function _analysisWithDrawElement() {
    analysisInnerLayer = layerSelectRef.value.getSelectInnerLayers()[0]

    if (positions?.length) {
      // 移除剖面几何
      if (analysisInnerLayer) {
        analysisInnerLayer.removeAllSectionGeometry()
      }
      // 重新设置剖面
      _setSectionGeometry()
    } else if (drawTool == null) {
      drawTool = new zondy.cesium.DrawElement(viewer)

      drawTool.startDrawingPolyline({
        callback(result) {
          positions = result.positions
          // 设置剖面
          _setSectionGeometry()

          drawTool.stopDrawing()
        }
      })
    }
  }

  return {
    ...toRefs(state),
    sectionDescription,
    isAnalysisDisabled,
    updateLayers,
    analysis,
    clearState,
    filterLayerCallBack
  }
}
