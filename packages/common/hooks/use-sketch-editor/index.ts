import { onMounted, onUnmounted } from 'vue'
import {
  zondy,
  ElevationInfo,
  ElevationMode,
  SketchDataType,
  SketchEditorState,
  SketchEditorEventType,
  SketchEditorToolEventType
} from '@mapgis/webclient-common'

type Engine = 'leaflet' | 'cesium' | 'mapboxgl'
interface SpatialReference {
  unit: string | number
  wkid: number
  wkt: any
}
interface Geometry {
  coordinates: number[][][]
  spatialReference: SpatialReference
}
interface SketchOption {
  isSnapVertexCoincident?: Boolean
  isSnapVertexInLine?: Boolean
  isSnapParallel?: Boolean
  isSnapPerpendicular?: Boolean
  snapSketchGeometry?: Boolean
  elevationMode?: ElevationMode
}

export const useSketchEditor = (geoView: any, engine: Engine, options?: SketchOption) => {
  const { map } = geoView
  const { GraphicsLayer } = zondy.layer
  const {
    isSnapVertexCoincident = false,
    isSnapVertexInLine = false,
    isSnapParallel = false,
    isSnapPerpendicular = false,
    snapSketchGeometry = false,
    elevationMode
  } = options || {}
  /**
   *  高程模式
   */
  const mode = elevationMode || ElevationMode.OnTheScene
  const elevationInfo = new ElevationInfo({ mode })
  /**
   *  捕获相关参数
   */
  const snapOption = {
    isSnapVertexCoincident, //是否自动捕捉顶点重合
    isSnapVertexInLine, // 是否自动捕捉线上的点
    isSnapParallel, // 是否自动捕捉平行线
    isSnapPerpendicular, // 是否自动捕捉垂线垂点
    snapSketchGeometry // 是否捕捉正在绘制的图形的边界
  }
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
   * 绘制完成后的笛卡尔坐标
   */
  let cartesian3
  /**
   * resolve函数
   */
  let drawResolve: ((data) => void) | null = null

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
    map.add(graphicsLayer)
    const option = {
      view: geoView,
      layer: graphicsLayer,
      snapOption,
      elevationInfo: {}
    }
    switch (engine) {
      case 'leaflet':
        sketchEditor = new zondy.leaflet.tool.sketch.SketchEditor(option)
        break
      case 'cesium':
        option.elevationInfo = elevationInfo
        sketchEditor = new zondy.cesium.tool.sketch.SketchEditor(option)
        break
      case 'mapboxgl':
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
        if (drawResolve) {
          drawResolve(geometry)
          drawResolve = null
        }
      }
    })
  }

  // 停止绘制
  function stopDraw() {
    sketchEditor.stop()
  }

  /**
   * @description 异步绘制
   * @return 返回绘制完成后的笛卡尔坐标，geometry
   */
  async function asyncDrawWrapper(draw: Function): Promise<Geometry> {
    return new Promise(resolve => {
      draw()
      drawResolve = resolve
    })
  }

  /**
   * @description 绘制点
   */
  function addPoint(): void {
    sketchEditor.start(SketchDataType.POINT)
  }

  /**
   * @description 绘制线
   */
  function addPolyline(): void {
    sketchEditor.start(SketchDataType.POLYLINE)
  }

  /**
   * @description 绘制区
   */
  const addPolygon = (): void => {
    sketchEditor.start(SketchDataType.POLYGON)
  }

  /**
   * @description 绘制圆
   */
  function addCircle(): void {
    sketchEditor.start(SketchDataType.CIRCLE)
  }

  /**
   * @description 绘制矩形
   */
  function addRectangle(): void {
    sketchEditor.start(SketchDataType.RECTANGLE)
  }

  /**
   * @description 绘制三角形
   */
  function addTriangle(): void {
    sketchEditor.start(SketchDataType.POLYGON, { vertexNumber: 3 })
  }

  /**
   * @description 移除所有绘制区域
   */
  function removeAllDraw(): void {
    graphicsLayer?.removeAll()
  }

  return {
    cartesian3,
    addPoint,
    addPolyline,
    addPolygon,
    addRectangle,
    addCircle,
    addTriangle,
    stopDraw,
    asyncDrawWrapper,
    removeAllDraw
  }
}
