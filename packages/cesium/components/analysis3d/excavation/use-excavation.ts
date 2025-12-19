import { reactive, shallowReactive, toRefs, onUnmounted, computed, watch, onDeactivated } from 'vue'
import type { SetupContext } from 'vue'
import type { ExcavationProps, ExcavationEmits } from './types'
import { useScene, useSceneState } from '@mapgis/webclient-vue3-cesium-hooks'
import { useSketchEditor, useView } from '@mapgis/webclient-vue3-common-hooks'
import { getCartesian3FromDegrees } from '@mapgis/webclient-vue3-cesium-utils'
import { LayerType, SubLayerType } from '@mapgis/webclient-common'
import groundImg1 from './images/ground-texture-1.jpg'
import groundImg2 from './images/ground-texture-2.jpg'
import wallImg1 from './images/wall-texture-1.jpg'
import wallImg2 from './images/wall-texture-2.jpg'

export const useExcavation = (props: ExcavationProps, emit: SetupContext<ExcavationEmits>['emit'], layerSelectRef) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the emit' variable starts being actually used in the future, please remove them.
  void emit

  const { getViewContainer } = useView()
  const { sceneViewCesium, zondy, Cesium, viewer } = useScene()
  const viewState = shallowReactive({
    view: sceneViewCesium,
    engine: 'cesium'
  })
  const { addPolygon, asyncDrawWrapper, removeAllDraw, stopDraw } = useSketchEditor(viewState)
  const { backupDepthTest, updateDepthTest, restoreDepthTest } = useSceneState()

  // 状态数据
  const state = reactive({
    excavateDepth: props.excavateDepth,
    terrainGroundFillImages: props.terrainGroundFillImages,
    terrainWallFillImages: props.terrainWallFillImages,
    modelFillImages: props.modelFillImages,
    // 选中的图层id列表
    checkedLayerIds: [],
    // 图层选择模式，1：挖开选择图层；2：保留选择图层
    layerSelectMode: 1,
    // 开挖精度，开挖采样间隔，值越小，精度越高
    samplePrecision: 10,
    // 是否开启模型封边
    useModelFill: true,
    // 选择的纹理值
    selectTerrainWall: '',
    selectTerrainGround: '',
    selectModelWall: wallImg1,
    // 遮罩
    maskShow: false,
    maskText: '正在分析中, 请稍等...',
    // 图层类型列表
    layerTypes: [LayerType.M3DModelCache, LayerType.cesium3DTilesModelCache],
    // 子图层类型列表
    sublayerTypes: [SubLayerType.IGSSceneSub, SubLayerType.IGSSceneSubM3DCache]
  })

  // 当前开挖分析对象
  let currentExcavateAnalysis = null
  // 实际开挖深度（基于地形的平均高程，因为地形有起伏）
  let exactExcavateDepth = 0
  // 绘制完成后的坐标
  let drawCartesian3Coordinates = []
  // 封边元素
  let primitivesWall
  // 要进行开挖的图层
  let analysisInnerLayers = []
  // 定时器
  let analysisTimer

  // 如果外部传入的地形底面填充的纹理选项为空，则创建一个默认的地形底面填充的纹理选项
  if (!state.terrainGroundFillImages || state.terrainGroundFillImages.length === 0) {
    // 初始化默认的地形底面填充的纹理选项
    state.terrainGroundFillImages = [
      { label: '底面纹理1', value: groundImg1 },
      { label: '底面纹理2', value: groundImg2 }
    ]
  }

  // 插入默认地形底面纹理
  state.terrainGroundFillImages.splice(0, 0, { label: '默认纹理', value: '' })

  // 如果外部传入的地形侧边填充的纹理选项为空，则创建一个默认的地形侧边填充的纹理选项
  if (!state.terrainWallFillImages || state.terrainWallFillImages.length === 0) {
    // 初始化默认的地形侧边填充的纹理选项
    state.terrainWallFillImages = [
      { label: '剖面纹理1', value: wallImg1 },
      { label: '剖面纹理2', value: wallImg2 }
    ]
  }

  // 插入默认地形剖面纹理
  state.terrainWallFillImages.splice(0, 0, { label: '默认纹理', value: '' })

  // 如果传入的模型封边的纹理为空，则创建一个默认的模型封边的纹理
  if (!state.modelFillImages || state.modelFillImages.length === 0) {
    // 初始化默认的模型封边的纹理
    state.modelFillImages = [
      { label: '剖面纹理1', value: wallImg1 },
      { label: '剖面纹理2', value: wallImg2 }
    ]
  }

  const maskParentDivElement = computed(() => {
    return getViewContainer()
  })

  watch(
    [
      () => state.selectTerrainWall,
      () => state.selectTerrainGround,
      () => state.selectModelWall,
      () => state.useModelFill
    ],
    () => {
      _updateAnalysisParams()
    }
  )

  onUnmounted(() => {
    clearState()
  })

  onDeactivated(() => {
    clearState()
  })

  /**
   * 开始分析
   */
  async function analysis() {
    // 由于分析对象是一次性的，所以当再一次启动分析的时候，需要先清除之前的
    clearState()

    // 备份和更新场景状态
    _backupAndUpdateSceneState()

    // 获取绘制完成后的坐标
    const geometry = await asyncDrawWrapper(addPolygon)
    const coordinates = geometry.coordinates[0] as [number, number, number][]
    // 将经纬度坐标转为笛卡尔
    const cartesian3 = getCartesian3FromDegrees(Cesium, coordinates)
    drawCartesian3Coordinates = [...cartesian3]

    // 移除绘制对象
    removeAllDraw()

    // 创建分析对象
    currentExcavateAnalysis = _createAnalysis()

    // 更新分析参数
    _updateAnalysisParams()
  }

  /**
   * 清除开挖分析
   */
  function clearState() {
    // 还原场景状态
    _restoreSceneState()
    // 清除分析
    _clearAnalysis()
    // 停止绘制
    stopDraw()

    // 重置开挖图层
    analysisInnerLayers = []
    // 重置坐标
    drawCartesian3Coordinates = []

    // 清除定时器
    if (analysisTimer) {
      clearTimeout(analysisTimer)
      analysisTimer = null
    }
  }

  /**
   * @description 获取开挖分析工具函数option参数
   */
  function _getExcavateOption() {
    const options = {
      unionClippingRegions: true, // 裁剪方向，false：原方向，true：反方向
      showCuttingPlane: false, // 是否显示辅助面
      samplePrecision: state.samplePrecision
    } as any

    if (state.selectTerrainWall) {
      options.terrainWallFillImage = state.selectTerrainWall
    }

    if (state.selectTerrainGround) {
      options.terrainGroundFillImage = state.selectTerrainGround
    }

    return options
  }

  /**
   * @description 获取模地形平均高程
   *
   * @param {Array} pnts - 底面笛卡尔坐标
   * @return {Number} - 地形平均高程
   */
  async function _getTerrainSampleHeight(pnts) {
    const terrainPositions = await Cesium.sampleTerrainMostDetailed(viewer.terrainProvider, pnts)
    const totolHeight = terrainPositions.reduce((pre, next) => {
      return pre + next.height
    }, 0)

    return totolHeight / terrainPositions.length || 0
  }

  /**
   * @description 获取开挖分析工具函数所需要的坐标格式
   *
   * @param {positions} 笛卡尔坐标
   */
  function _getCuttingCoordinates(positions) {
    // 开挖工具函数需要的坐标格式
    const cuttingCoordinates = []
    // 经纬度坐标，获取开挖深度需要
    const cartographicPnts = []

    for (let i = 0; i < positions.length; i++) {
      const position = positions[i]
      const c1 = Cesium.Cartographic.fromCartesian(position)
      cartographicPnts.push(c1)
      const p1 = new Cesium.Cartesian3(
        Cesium.Math.toDegrees(c1.longitude),
        Cesium.Math.toDegrees(c1.latitude),
        c1.height
      )
      cuttingCoordinates.push(p1)
    }
    return [cuttingCoordinates, cartographicPnts]
  }

  /**
   * @description 模型封边函数
   *
   * @param {Array} bottomPos - 底面坐标
   * @param {Array} modelPositions - 顶面坐标
   */
  function _createWellWall(bottomPos, modelPositions) {
    if (!bottomPos.length) {
      return
    }

    // 采取模型上的点
    const maxHeights = []
    const minHeights = []
    const positions = []
    for (let i = 0; i < modelPositions.length; i++) {
      const p1 = modelPositions[i]
      if (p1.height) {
        const c1 = Cesium.Cartesian3.fromRadians(p1.longitude, p1.latitude, p1.height)
        const p2 = Cesium.Cartographic.fromCartesian(bottomPos[i])
        positions.push(c1)
        maxHeights.push(p1.height)
        minHeights.push(p2.height)
      }
    }
    const wall = new Cesium.WallGeometry({
      positions,
      maximumHeights: maxHeights,
      minimumHeights: minHeights
    })
    const geometry = Cesium.WallGeometry.createGeometry(wall)
    const material = new Cesium.Material({
      fabric: {
        materials: {
          diffuseMaterial: {
            type: 'DiffuseMap',
            uniforms: {
              image: state.selectModelWall
            }
          }
        },
        components: {
          diffuse: 'diffuseMaterial.diffuse'
        }
      }
    })
    const appearance = new Cesium.MaterialAppearance({
      translucent: false,
      flat: true,
      material,
      faceForward: true,
      closed: false
    })
    const wallSpace = new Cesium.Primitive({
      geometryInstances: new Cesium.GeometryInstance({
        geometry,
        attributes: {
          color: Cesium.ColorGeometryInstanceAttribute.fromColor(Cesium.Color.GREY)
        }
      }),
      appearance,
      asynchronous: false
    })

    primitivesWall = viewer.scene.primitives.add(wallSpace)
  }

  /**
   * @description 获取模型高程坐标
   *
   * @param {Array} pnts - 底面笛卡尔坐标
   * @return {Array} - 模型高程数组坐标
   */
  function _getModelSampleHeight(pnts) {
    const positions = pnts.map(item => {
      const c1 = Cesium.Cartographic.fromCartesian(item)
      return c1
    })
    const sampledPositions = []

    for (let n = 0; n < positions.length; n++) {
      positions[n].height = viewer.scene.sampleHeight(positions[n])
      sampledPositions.push(positions[n].clone())
    }

    return sampledPositions
  }

  /**
   * @description 工具函数：将坐标按照精度分割成多个坐标
   *
   * @param {Array} positions - 被划分的笛卡尔坐标
   * @param {Number} samplePrecision - 划分多少等分
   * @return {Array} - 不含高度的划分后坐标
   */
  function _getSplitCoordinates(positions, samplePrecision) {
    const length = positions.length

    if (length > 0) {
      const noHeightPos = []
      for (let i = 0; i < length; i++) {
        const u = i == length - 1 ? 0 : i + 1
        const cartographicPrev = Cesium.Cartographic.fromCartesian(positions[i])
        const cartographicNext = Cesium.Cartographic.fromCartesian(positions[u])
        const prev = [cartographicPrev.longitude, cartographicPrev.latitude]
        const next = [cartographicNext.longitude, cartographicNext.latitude]
        if (i == 0) {
          noHeightPos.push(Cesium.Cartesian3.fromRadians(prev[0], prev[1], 0))
        }
        const distance = Cesium.Cartesian3.distance(positions[i], positions[u])
        const split = Math.ceil(distance / samplePrecision)
        for (let j = 1; j <= split; j++) {
          const longitudeLerp = Cesium.Math.lerp(prev[0], next[0], j / split)
          const latitudeLerp = Cesium.Math.lerp(prev[1], next[1], j / split)
          if (i != length - 1 || j != split) {
            noHeightPos.push(Cesium.Cartesian3.fromRadians(longitudeLerp, latitudeLerp, 0))
          }
        }
      }

      return noHeightPos
    }
  }

  /**
   * 创建分析对象
   * @returns 分析对象
   */
  function _createAnalysis() {
    if (state.layerSelectMode === 1) {
      // 挖开选择图层
      analysisInnerLayers = layerSelectRef.value.getSelectInnerLayers()
    } else {
      // 保留选择图层，需要反向选择
      analysisInnerLayers = layerSelectRef.value.getUnSelectInnerLayers()
    }

    return new zondy.cesium.CuttingTool(viewer, [...analysisInnerLayers], {
      isCuttingTerrain: true,
      onErrorCallback(type, msg) {
        console.warn('错误信息：' + type + ':' + msg)
      }
    })
  }

  /**
   *  分析参数变化后更新分析结果
   */
  function _updateAnalysisParams() {
    if (currentExcavateAnalysis && drawCartesian3Coordinates.length > 0) {
      // 清除定时器
      if (analysisTimer) {
        clearTimeout(analysisTimer)
        analysisTimer = null
      }

      // 移除分析结果
      _removePrimitivesWall()

      // 打开遮罩
      state.maskShow = true
      // setTimeout让出主线程，让Mask有机会渲染
      analysisTimer = setTimeout(async () => {
        try {
          // 获取开挖工具函数需要的坐标和一个经纬度坐标(地形高程采集)
          const [cuttingCoordinates, cartographicPnts] = _getCuttingCoordinates(drawCartesian3Coordinates)

          // 获取地形平均高程，从而得到实际开挖深度
          let avgTerrainHeight = 0
          if (viewer.terrainProvider._layers) {
            // 如果加载了地形
            avgTerrainHeight = await _getTerrainSampleHeight(cartographicPnts)
          }
          exactExcavateDepth = (state.excavateDepth - avgTerrainHeight) * -1

          // 如果开启了模型封边，则创建封边实体对象
          if (analysisInnerLayers.length && state.useModelFill) {
            // 根据绘制的坐标进行坐标分割得到更精细的坐标
            const splitCoordinates = _getSplitCoordinates(drawCartesian3Coordinates, state.samplePrecision)
            // 获取模型高程坐标
            const sampledPositions = _getModelSampleHeight(splitCoordinates)
            // 进行模型封边
            _createWellWall(splitCoordinates, sampledPositions)
          }

          // 最大高程
          const maxSampleHeight = 5000

          // 调用开挖分析工具函数
          currentExcavateAnalysis.createModelCuttingVolume(
            cuttingCoordinates, // 区域边界点数组
            exactExcavateDepth, // 开挖深度
            maxSampleHeight, // 最大高程
            _getExcavateOption()
          )
          // 关闭遮罩
          state.maskShow = false
        } catch (error) {
          console.warn(`开挖分析执行报错${error}`)
          state.maskShow = false
        }
      })
    }
  }

  /**
   * 销毁分析对象
   */
  function _destroyAnalysis() {
    if (currentExcavateAnalysis) {
      currentExcavateAnalysis = null
    }
  }

  /**
   * 清除分析对象
   */
  function _clearAnalysis() {
    // 移除模型封边对象
    _removePrimitivesWall()
    // 清除分析对象
    _destroyAnalysis()
  }

  /**
   * 移除开挖分析的结果
   */
  function _removePrimitivesWall() {
    if (primitivesWall) {
      viewer.scene.primitives.remove(primitivesWall)
    }
    if (currentExcavateAnalysis) {
      currentExcavateAnalysis.removeAll()
    }
  }

  /**
   * 备份和更新场景状态
   */
  function _backupAndUpdateSceneState() {
    // 备份并设置深度检测状态
    backupDepthTest()

    // 启用深度检测
    updateDepthTest(true)
  }

  /**
   * 还原场景状态
   */
  function _restoreSceneState() {
    // 还原深度检测状态
    restoreDepthTest()
  }

  return { ...toRefs(state), maskParentDivElement, analysis, clearState }
}
