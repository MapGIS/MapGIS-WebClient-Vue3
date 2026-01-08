import { reactive, shallowReactive, toRefs, computed, onUnmounted, watch, onDeactivated, onMounted } from 'vue'
import type { SetupContext } from 'vue'
import type { ModelCuttingProps, ModelCuttingEmits } from './types'
import { CuttingTypeEnum } from './types'
import { useScene, useSceneState } from '@mapgis/webclient-vue3-cesium-hooks'
import { useSketchEditor, useView } from '@mapgis/webclient-vue3-common-hooks'
import { transformColor } from '@mapgis/webclient-vue3-cesium-utils'
import { LayerType, SubLayerType, LayerEventType } from '@mapgis/webclient-common'

export const useModelCutting = (
  props: ModelCuttingProps,
  emit: SetupContext<ModelCuttingEmits>['emit'],
  layerSelectRef
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'props' and 'emit' variable starts being actually used in the future, please remove them.
  void props
  void emit

  const { getViewContainer } = useView()
  const { sceneViewCesium, zondy, Cesium, viewer, map } = useScene()
  const { backupDepthTest, updateDepthTest, restoreDepthTest } = useSceneState()
  const viewState = shallowReactive({
    view: sceneViewCesium,
    engine: 'cesium'
  })
  const { addPolygon, addPolyline, asyncDrawWrapper, removeAllDraw } = useSketchEditor(viewState)

  // 状态数据
  const state = reactive({
    // 选中的图层id列表
    checkedLayerIds: [],
    // 剖切方式
    cuttingType: CuttingTypeEnum.Axis,
    // 坐标轴
    axis: 'X',
    // 最小剖切距离
    min: -1000,
    // 最大剖切距离
    max: 1000,
    // 动画时间
    animateTime: 10,
    // 剖切距离
    distance: 0,
    // 是否显示剖切面
    showCuttingPlane: true,
    // 是否逆向
    isReverse: false,
    // 辅助面颜色
    cuttingColor: 'rgba(200,200,200,0.5)',
    minHeight: 0,
    maxHeight: 0,
    minCutting: 0,
    maxCutting: 0,
    // 图层类型列表
    layerTypes: [LayerType.M3DModelCache, LayerType.cesium3DTilesModelCache],
    // 子图层类型列表
    sublayerTypes: [SubLayerType.IGSSceneSub, SubLayerType.IGSSceneSubM3DCache],
    // 遮罩
    maskShow: false,
    maskText: '正在分析中, 请稍等...'
  })

  // 分析工具
  let modelCuttingAnalysis = null
  // 要进行开挖的图层
  let analysisInnerLayers = []
  // 最大包围盒
  let mergeLayersBoundingSphere
  // 剖切选项
  const cuttingTypeOptions = [
    { value: CuttingTypeEnum.Axis, label: '坐标轴' },
    { value: CuttingTypeEnum.PolyLine, label: '绘制剖切面' },
    { value: CuttingTypeEnum.Polygon, label: '绘制裁剪区' }
  ]
  // 辅助面的高度缩放比
  let scaleHeight = 2.5
  // 辅助面的宽度缩放比
  let scaleWidth = 2.5
  // 动画requestAnimation
  let animationRaf
  // 绘制的坐标
  let drawCoordinates
  // 是否有执行过剖切
  let hasAnalysisResult = false

  // 剖切方向
  const direction = computed(() => {
    const cuttingDirection = state.isReverse ? 1 : -1

    switch (state.axis) {
      case 'X':
        return new Cesium.Cartesian3(cuttingDirection, 0.0, 0.0)
      case 'Y':
        return new Cesium.Cartesian3(0.0, cuttingDirection, 0.0)
      case 'Z':
        return new Cesium.Cartesian3(0.0, 0.0, cuttingDirection)
      default:
        return new Cesium.Cartesian3(cuttingDirection, 0.0, 0.0)
    }
  })

  // 分析按钮是否禁用
  const isAnalysisDisabled = computed(() => !state.checkedLayerIds.length)

  const maskParentDivElement = computed(() => {
    return getViewContainer()
  })

  /**
   * 坐标轴改变
   */
  watch(
    () => state.axis,
    () => {
      _getMaxMinDistance()
      _startModelCutting()
    }
  )

  /**
   * 选择的图层改变
   */
  watch(
    () => state.checkedLayerIds,
    () => {
      clearState()
      _getMaxMinDistance()
    }
  )

  /**
   * 剖切方向改变
   */
  watch(() => state.isReverse, _startModelCutting)

  /**
   * 剖切距离改变
   */
  watch(() => state.distance, _changePlaneDistance)

  /**
   * 显示剖切面改变
   */
  watch(() => state.showCuttingPlane, _changePlaneVisible)

  /**
   * 剖切颜色改变
   */
  watch(() => state.cuttingColor, _changePlaneColor)

  onUnmounted(() => {
    clearState()
    map.off(LayerEventType.layerUpdate, _onFillClipChange)
  })

  onMounted(() => {
    // 监听图层的fillClip属性改变, 开启/关闭剖面封边
    map.on(LayerEventType.layerUpdate, _onFillClipChange)
  })

  onDeactivated(() => {
    clearState()
  })

  /**
   * 切换剖切方式
   */
  function handleCuttingTypeChange() {
    clearState()
  }

  /**
   * 更新分析图层列表
   */
  function updateLayers() {
    layerSelectRef.value?.updateLayers()
  }

  function analysis() {
    clearState()
    _backupAndUpdateSceneState()

    // 创建分析对象
    modelCuttingAnalysis = _createAnalysis()
    _startModelCutting()
  }

  /**
   * 动态分析
   */
  function dynamicAnalysis() {
    const totalTime = state.animateTime * 1000
    // 每帧的时间16.7ms，与requestAnimationFrame匹配
    const frameTime = 16.7
    const step = ((state.max - state.min) / totalTime) * frameTime

    const _startAnimation = () => {
      state.distance += step
      if (state.distance >= state.max) {
        state.distance = state.min
      }
      animationRaf = requestAnimationFrame(_startAnimation)
    }

    analysis()
    _startAnimation()
  }

  function clearState() {
    hasAnalysisResult = false

    _stopAnimation()
    modelCuttingAnalysis?.removeAll()
    modelCuttingAnalysis = null
    drawCoordinates = null
    _restoreSceneState()
  }

  /**
   * 监听到图层的fillClip属性改变
   */
  function _onFillClipChange(e) {
    const innerLayerRender = e.updateContent.find(item => ['fillClip', 'enableSection'].includes(item.name))

    if (innerLayerRender) {
      state.maskShow = true
      // 在里面再监听一次的原因是在这个时候，innerLayers才是能拿到的，才可以进行重新分析
      sceneViewCesium.once(LayerEventType.layerViewUpdate, data => {
        const { updateContent } = data
        const isInnerLayerRender = updateContent.find(item => ['fillClip', 'enableSection'].includes(item.name))

        if (hasAnalysisResult && isInnerLayerRender) {
          // 如果之前分析过了，那么要重新分析，因为设置剖面会重新构造图层，分析结果会消失
          modelCuttingAnalysis.removeAll()
          modelCuttingAnalysis = _createAnalysis()
          _startModelCutting()
        }

        state.maskShow = false
      })
    }
  }

  /**
   * 停止动态剖切的动画效果
   */
  function _stopAnimation() {
    if (animationRaf) {
      cancelAnimationFrame(animationRaf)
    }
  }

  /**
   * 执行剖切
   */
  function _startModelCutting() {
    if (!modelCuttingAnalysis) return

    switch (state.cuttingType) {
      case CuttingTypeEnum.Axis:
        _cuttingAxis()
        break
      case CuttingTypeEnum.PolyLine:
        _cuttingPolyLine()
        break
      case CuttingTypeEnum.Polygon:
        _cuttingPolygon()
        break
      default:
        break
    }

    hasAnalysisResult = true
  }

  /**
   * 绘制裁剪体剖切
   */
  async function _cuttingPolygon() {
    // 如果没有绘制的坐标，则重新绘制
    if (!drawCoordinates) {
      const geometry = await asyncDrawWrapper(addPolygon)

      removeAllDraw()

      const { coordinates } = geometry

      if (!coordinates[0]?.length) {
        return
      }

      drawCoordinates = coordinates[0]
    } else {
      // 存在坐标的时候，重新创建分析对象，实现基于上一次绘制坐标的分析
      modelCuttingAnalysis?.removeAll()
      modelCuttingAnalysis = _createAnalysis()
    }

    const pnts = []
    drawCoordinates.forEach(([lon, lat, height]) => {
      const pnt = new Cesium.Cartesian3(lon, lat, height)

      pnts.push(pnt)
    })

    modelCuttingAnalysis.createModelCuttingVolume(
      pnts,
      //裁剪深度
      state.minCutting,
      //裁剪高度
      state.maxCutting,
      {
        unionClippingRegions: state.isReverse,
        color: transformColor(Cesium, state.cuttingColor),
        showCuttingPlane: state.showCuttingPlane
      }
    )
  }

  /**
   * 绘制裁剪面剖切
   */
  async function _cuttingPolyLine() {
    // 如果没有绘制的坐标，则重新绘制
    if (!drawCoordinates) {
      const geometry = await asyncDrawWrapper(addPolyline)

      removeAllDraw()

      const { coordinates } = geometry

      if (!coordinates?.length) {
        return
      }

      drawCoordinates = coordinates
    } else {
      // 存在坐标的时候，重新创建分析对象，实现基于上一次绘制坐标的分析
      modelCuttingAnalysis?.removeAll()
      modelCuttingAnalysis = _createAnalysis()
    }

    if (drawCoordinates.length == 2) {
      // 两个点的线段
      const [c1, c2] = drawCoordinates
      const p1 = new Cesium.Cartesian3(c1[0], c1[1], c1[2])
      const p2 = new Cesium.Cartesian3(c2[0], c2[1], c2[2])

      modelCuttingAnalysis.createModelCuttingPlaneFromLine(p1, p2, {
        //裁剪方向
        unionClippingRegions: state.isReverse,
        //配置辅助面的颜色，以及透明度
        color: transformColor(Cesium, state.cuttingColor),
        //是否显示辅助面
        showCuttingPlane: state.showCuttingPlane,
        //辅助面宽度缩放比例
        scaleWidth,
        //辅助面高度缩放比例
        scaleHeight
      })
    } else {
      const lines = drawCoordinates.map(c => new Cesium.Cartesian3(c[0], c[1], c[2]))

      modelCuttingAnalysis.createModelCuttingPlaneFromPolyline(lines, {
        //裁剪方向，false为原方向，true为反方向
        unionClippingRegions: state.isReverse,
        //配置辅助面的颜色，以及透明度
        color: transformColor(Cesium, state.cuttingColor),
        //是否显示辅助面
        showCuttingPlane: state.showCuttingPlane,
        //辅助面宽度缩放比例
        scaleWidth,
        //辅助面高度缩放比例
        scaleHeight
      })
    }
  }

  /**
   * 坐标轴剖切
   */
  function _cuttingAxis() {
    modelCuttingAnalysis.createModelCuttingPlane(direction.value, {
      distance: state.distance || 0,
      color: transformColor(Cesium, state.cuttingColor),
      //是否显示辅助面
      showCuttingPlane: state.showCuttingPlane,
      // 剖切辅助面的宽高缩放比(基于模型球的半径)
      scaleHeight,
      scaleWidth
    })
  }

  /**
   * 修改剖切距离
   */
  function _changePlaneDistance() {
    modelCuttingAnalysis && (modelCuttingAnalysis.distance = state.distance)
  }

  /**
   * 修改剖切面颜色
   */
  function _changePlaneColor() {
    const color = transformColor(Cesium, state.cuttingColor)
    modelCuttingAnalysis?.changePlaneColor(color)
  }

  /**
   * 是否显示剖面
   */
  function _changePlaneVisible() {
    modelCuttingAnalysis?.showCuttingPlane(state.showCuttingPlane)
  }

  /**
   * 获取剖切距离的最大最小值
   */
  function _getMaxMinDistance() {
    if (state.checkedLayerIds.length) {
      analysisInnerLayers = layerSelectRef.value.getSelectInnerLayers()
      const range = _getM3DSetArrayRange(analysisInnerLayers)

      _getMaxMinByRange(range)
    }
  }

  /**
   * 根据剖切方向获取剖切面离包围盒中心点的最大最小值
   */
  function _getMaxMinByRange(range) {
    const { xmin, ymin, xmax, ymax, zmin, zmax } = range

    state.minHeight = Math.floor(zmin)
    state.maxHeight = Math.floor(zmax)
    state.minCutting = state.minHeight
    state.maxCutting = state.maxHeight

    // 获取模型集包围球的半径
    const { radius } = mergeLayersBoundingSphere

    switch (state.axis) {
      case 'X':
        state.min = Math.floor(xmin)
        state.max = Math.floor(xmax)
        state.distance = Math.floor((xmin + xmax) / 2)
        // 如果是x轴，那么剖切面的宽是y方向，高是z方向
        // 因为剖切面是基于包围球的半径计算宽高的，这里使用剖切面的边长除以包围球，计算出对应的scale，接口中，会基于包围球半径和scale计算出剖切面的宽高
        scaleHeight = (zmax - zmin) / radius
        scaleWidth = (ymax - ymin) / radius
        break
      case 'Y':
        state.min = Math.floor(ymin)
        state.max = Math.floor(ymax)
        state.distance = Math.floor((ymin + ymax) / 2)
        // 如果是y轴，那么剖切面的宽是x方向，高是z方向
        scaleHeight = (zmax - zmin) / radius
        scaleWidth = (xmax - xmin) / radius
        break
      case 'Z':
        const height = zmax - zmin
        state.min = -Math.floor(height)
        state.max = Math.floor(height)
        state.distance = 0
        // 如果是z轴，那么剖切面的宽是x方向，高是y方向
        scaleHeight = (ymax - ymin) / radius
        scaleWidth = (xmax - xmin) / radius
        break
      default:
        break
    }
  }

  /**
   * 获取一个m3d的包围盒范围(以最大包围盒中心点为原点)
   */
  function _getM3DSetRange(m3dSet, boundingSphere) {
    const layersBoundingSphereCenter = boundingSphere.center
    const layersBoundingSphereRadius = boundingSphere.radius
    const transform = m3dSet._root.computedTransform
    let xmin = 0,
      ymin = 0,
      xmax = 0,
      ymax = 0,
      zmin = 0,
      zmax = 0

    if (!transform) {
      return null
    }

    const inverseMatrix = Cesium.Matrix4.inverse(transform, new Cesium.Matrix4())

    if (m3dSet instanceof Cesium.Cesium3DTileset) {
      const range = { xmin, ymin, xmax, ymax, zmin, zmax }
      Object.keys(range).forEach(item => {
        if (item == 'xmin' || item == 'ymin') range[item] = -layersBoundingSphereRadius
        if (item == 'xmax' || item == 'ymax') range[item] = layersBoundingSphereRadius
        if (item == 'zmin') range[item] = -layersBoundingSphereRadius / 2
        if (item == 'zmax') range[item] = layersBoundingSphereRadius / 2
      })
      return range
    }

    // 东北角
    const northeastCornerCartesian = m3dSet._root.boundingVolume.northeastCornerCartesian
    // 东北角本地坐标
    const northeastCornerLocal = Cesium.Matrix4.multiplyByPoint(
      inverseMatrix,
      northeastCornerCartesian,
      new Cesium.Cartesian3()
    )
    // 西南角
    const southwestCornerCartesian = m3dSet._root.boundingVolume.southwestCornerCartesian
    // 西南角本地坐标
    const southwestCornerLocal = Cesium.Matrix4.multiplyByPoint(
      inverseMatrix,
      southwestCornerCartesian,
      new Cesium.Cartesian3()
    )

    zmin = m3dSet._root.boundingVolume.minimumHeight
    zmax = m3dSet._root.boundingVolume.maximumHeight

    // 多个模型合并包围盒中心点本地坐标
    const layersBoundingSphereCenterLocal = Cesium.Matrix4.multiplyByPoint(
      inverseMatrix,
      layersBoundingSphereCenter,
      new Cesium.Cartesian3()
    )

    xmin = southwestCornerLocal.x - layersBoundingSphereCenterLocal.x
    ymin = southwestCornerLocal.y - layersBoundingSphereCenterLocal.y
    xmax = northeastCornerLocal.x - layersBoundingSphereCenterLocal.x
    ymax = northeastCornerLocal.y - layersBoundingSphereCenterLocal.y

    return { xmin, ymin, xmax, ymax, zmin, zmax }
  }

  /**
   * 获取多个M3D的最大包围盒范围(以最大包围盒中心点为原点)
   */
  function _getM3DSetArrayRange(m3dSetArray) {
    let xmin = 0,
      ymin = 0,
      xmax = 0,
      ymax = 0,
      zmin = 0,
      zmax = 0

    mergeLayersBoundingSphere = zondy.cesium.AlgorithmLib.mergeLayersBoundingSphere(m3dSetArray)

    for (let i = 0; i < m3dSetArray.length; i++) {
      const m3d = m3dSetArray[i]
      const range = _getM3DSetRange(m3d, mergeLayersBoundingSphere)

      if (!range) {
        continue
      }

      if (!xmin == undefined || range.xmin < xmin) {
        xmin = range.xmin
      }
      if (!ymin || range.ymin < ymin) {
        ymin = range.ymin
      }
      if (!xmax || range.xmax > xmax) {
        xmax = range.xmax
      }
      if (!ymax || range.ymax > ymax) {
        ymax = range.ymax
      }
      if (!zmin || range.zmin < zmin) {
        zmin = range.zmin
      }
      if (!zmax || range.zmax > zmax) {
        zmax = range.zmax
      }
    }

    return { xmin, ymin, xmax, ymax, zmin, zmax }
  }

  /**
   * 创建分析对象
   * @returns 分析对象
   */
  function _createAnalysis() {
    analysisInnerLayers = layerSelectRef.value.getSelectInnerLayers()

    return new zondy.cesium.CuttingTool(viewer, [...analysisInnerLayers], {
      isCuttingTerrain: false,
      onErrorCallback(type, msg) {
        console.warn('错误信息：' + type + ':' + msg)
      }
    })
  }

  /**
   * 备份和更新场景状态
   */
  function _backupAndUpdateSceneState() {
    // 备份并设置深度检测状态
    backupDepthTest()
    updateDepthTest(true)
  }

  /**
   * 还原场景状态
   */
  function _restoreSceneState() {
    // 还原深度检测状态
    restoreDepthTest()
  }

  return {
    ...toRefs(state),
    cuttingTypeOptions,
    layerSelectRef,
    isAnalysisDisabled,
    maskParentDivElement,
    handleCuttingTypeChange,
    updateLayers,
    dynamicAnalysis,
    analysis,
    clearState
  }
}
