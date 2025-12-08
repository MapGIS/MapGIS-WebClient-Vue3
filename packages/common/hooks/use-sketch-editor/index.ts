import { onMounted, onUnmounted, watch } from 'vue'
import type { SketchStyle } from '@mapgis/webclient-common'
import {
  zondy,
  ElevationInfo,
  ElevationMode,
  SketchDataType,
  SketchEditorState,
  SketchEditorEventType,
  SketchEditorToolEventType
} from '@mapgis/webclient-common'
import { EngineEnum } from '@mapgis/webclient-vue3-common-utils'

interface SpatialReference {
  unit: string | number
  wkid: number
  wkt: any
}
interface Geometry {
  coordinates: number[][][]
  spatialReference: SpatialReference
  [key: string]: any
}
interface SnapOption {
  isSnapVertexCoincident?: Boolean
  isSnapVertexInLine?: Boolean
  isSnapParallel?: Boolean
  isSnapPerpendicular?: Boolean
  snapSketchGeometry?: Boolean
}

interface SketchOption {
  snapOption?: SnapOption
  elevationMode?: ElevationMode
  sketchStyle?: SketchStyle
  editable?: Boolean
  isSimple?: Boolean
}

interface SketchCallbacks {
  selectFeature?: (feature) => void
  completeFeature?: (feature) => void
  createFeature?: (feature) => void
}

export const useSketchEditor = (viewState, sketchOptions?: SketchOption, sketchCallbacks?: SketchCallbacks) => {
  const { GraphicsLayer } = zondy.layer
  const {
    // 草图捕获配置项
    snapOption = {
      //是否自动捕捉顶点重合
      isSnapVertexCoincident: false,
      // 是否自动捕捉线上的点
      isSnapVertexInLine: false,
      // 是否自动捕捉平行线
      isSnapParallel: false,
      // 是否自动捕捉垂线垂点
      isSnapPerpendicular: false,
      // 是否捕捉正在绘制的图形的边界
      snapSketchGeometry: false
    },
    elevationMode,
    // 草图符号
    sketchStyle,
    // 草图是否可编辑
    editable = false,
    // 草图是否进行拓扑检查
    isSimple = false
  } = sketchOptions || {}

  /**
   *  高程模式
   */
  const mode = elevationMode || ElevationMode.onTheScene
  const elevationInfo = new ElevationInfo({ mode })

  /**
   * graphicsLayer 图层
   */
  let graphicsLayer
  /**
   * 草图编辑器
   */
  let sketchEditor
  /**
   * 绘制完成后当前geometry元素
   */
  let geometry: Geometry
  /**
   * resolve函数
   */
  let drawResolve: ((data) => void) | null = null
  /**
   * 绘制第一个点调用的resolve函数
   */
  let addFirstPointResolve: ((data) => void) | null = null

  /**
   * 监听viewState变化，重新初始化草图编辑器
   */
  watch(viewState, () => {
    sketchEditor?.destroy()
    sketchEditor = null
    initSketchEditor()
  })

  onMounted(() => {
    initSketchEditor()
  })

  // 销毁草图编辑器
  onUnmounted(() => {
    sketchEditor?.destroy()
    sketchEditor = null
  })

  /**
   * @description 初始化图形图层对象
   */
  function initSketchEditor() {
    graphicsLayer = new GraphicsLayer()
    viewState.view.graphicsLayers.add(graphicsLayer)

    const option = {
      view: viewState.view,
      layer: graphicsLayer,
      snapOption,
      elevationInfo: {},
      sketchStyle,
      editable,
      isSimple
    }

    switch (viewState.engine) {
      case EngineEnum.Leaflet:
        sketchEditor = new zondy.leaflet.tool.sketch.SketchEditor(option)
        break
      case EngineEnum.Cesium:
        option.elevationInfo = elevationInfo
        sketchEditor = new zondy.cesium.tool.sketch.SketchEditor(option)
        break
      case EngineEnum.MapboxGL:
        sketchEditor = new zondy.mapboxgl.tool.sketch.SketchEditor(option)
    }

    // 初始化草图编辑器事件
    initSketchEvent()
  }

  // 初始化草图编辑器事件
  function initSketchEvent() {
    // 注册草图编辑器 创建时事件
    sketchEditor.on(SketchEditorEventType.create, event => {
      if (event.toolEventInfo && event.toolEventInfo.type === SketchEditorToolEventType.geometryUnsimple) {
        console.warn('草图编辑不符合拓扑规则')
      }
      if (event.state === SketchEditorState.complete) {
        geometry = event.feature.geometry
        // 这里记录feature的id，方便后面移除
        geometry.id = event.feature.id
        if (drawResolve) {
          drawResolve(geometry)
          drawResolve = null
        }
      }
      if (event.toolEventInfo && event.toolEventInfo.type === SketchEditorToolEventType.vertexAdd) {
        if (addFirstPointResolve) {
          addFirstPointResolve(event)
          addFirstPointResolve = null
        }
      }
    })

    // 注册草图编辑器 创建时事件
    sketchEditor.on(SketchEditorEventType.create, event => {
      if (sketchCallbacks && sketchCallbacks.createFeature) {
        sketchCallbacks.createFeature(event.feature)
      }
    })

    // 注册草图编辑器 更新时事件
    sketchEditor.on(SketchEditorEventType.update, event => {
      if (event.state === SketchEditorState.start && sketchCallbacks && sketchCallbacks.selectFeature) {
        sketchCallbacks.selectFeature(event.feature)
      }

      if (event.state === SketchEditorState.complete && sketchCallbacks && sketchCallbacks.completeFeature) {
        sketchCallbacks.completeFeature(event.feature)
      }
    })
  }

  // 停止绘制
  function stopDraw() {
    sketchEditor?.stop()
    sketchEditor?.setIsShowTip(false)
  }

  /**
   * @description 异步绘制
   * @param {Function} draw 绘制函数
   * @param {Function} callBack 回调函数，用于获取第一个绘制点的事件信息，可以不传
   * @return 返回绘制完成后的笛卡尔坐标，geometry
   */
  async function asyncDrawWrapper(draw: Function, callBack?: Function): Promise<Geometry> {
    if (draw === addPoint || draw === addText) {
      // 绘制点的时候，不会触发SketchEditorEventType.create里event.toolEventInfo.type === SketchEditorToolEventType.vertexAdd里的内容，这里需要单独处理
      // promise的链式调用不适用于绘制点
      return new Promise(resolve => {
        draw()
        drawResolve = resolve
      })
    } else {
      // 这里是promise的链式调用
      return new Promise(resolve1 => {
        draw()
        addFirstPointResolve = resolve1
      }).then(event => {
        // 回调函数返回绘制的第一个点
        if (callBack) {
          callBack(graphicsLayer, event)
        }
        return new Promise(resolve2 => {
          drawResolve = resolve2
        })
      })
    }
  }

  /**
   * @description 绘制点
   */
  function addPoint(): void {
    sketchEditor.setIsShowTip(true)
    sketchEditor.start(SketchDataType.point)
  }

  /**
   * @description 绘制线
   */
  function addPolyline(): void {
    sketchEditor.setIsShowTip(true)
    sketchEditor.start(SketchDataType.polyline)
  }

  /**
   * @description 绘制区
   */
  const addPolygon = (): void => {
    sketchEditor.setIsShowTip(true)
    sketchEditor.start(SketchDataType.polygon)
  }

  /**
   * @description 绘制圆
   */
  function addCircle(): void {
    sketchEditor.setIsShowTip(true)
    sketchEditor.start(SketchDataType.circle)
  }

  /**
   * @description 绘制矩形
   */
  function addRectangle(): void {
    sketchEditor.setIsShowTip(true)
    sketchEditor.start(SketchDataType.rectangle)
  }

  /**
   * @description 绘制三角形
   */
  function addTriangle(): void {
    sketchEditor.setIsShowTip(true)
    sketchEditor.start(SketchDataType.polygon, { vertexNumber: 3 })
  }

  /**
   * @description 绘制文字
   */
  function addText(): void {
    sketchEditor.setIsShowTip(true)
    sketchEditor.start(SketchDataType.text)
  }

  /**
   * @description 移除当前草图
   */
  function removeCurrent(): void {
    sketchEditor?.remove()
  }

  /**
   * @description 移除所有绘制区域
   */
  function removeAllDraw(): void {
    graphicsLayer?.removeAll()
  }

  /**
   * 获取覆盖物图层
   * @returns 返回覆盖物图层
   */
  function getGraphicsLayer() {
    return graphicsLayer
  }

  /**
   * @description 设置草图样式
   * @param {SketchStyle} sketchStyle 草图符号
   */
  function setSketchStyle(sketchStyle: SketchStyle) {
    sketchEditor.setSketchStyle(sketchStyle)
  }

  /**
   * @description 获取草图样式
   * @return {SketchStyle}  草图符号
   */
  function getSketchStyle(): SketchStyle {
    return sketchEditor.getSketchStyle()
  }

  /**
   * @description 设置草图编辑器当前layer
   * @param {graphicsLayer} 标绘图层
   */
  function setSketchLayer(graphicsLayer) {
    sketchEditor.layer = graphicsLayer
  }

  /**
   * @description 设置草图编辑器捕捉选项
   * @param snapOption 捕捉选项
   */
  function setSnapOption(snapOption) {
    sketchEditor.snapOption = snapOption
  }

  /**
   * @description 根据id选中要素
   */
  function selectFeatureById(featureId: string): void {
    sketchEditor.select(featureId)
  }

  return {
    getGraphicsLayer,
    addPoint,
    addPolyline,
    addPolygon,
    addRectangle,
    addCircle,
    addTriangle,
    addText,
    stopDraw,
    asyncDrawWrapper,
    removeCurrent,
    removeAllDraw,
    setSketchStyle,
    getSketchStyle,
    setSketchLayer,
    setSnapOption,
    selectFeatureById
  }
}
