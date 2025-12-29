import { toRefs, reactive, onBeforeUnmount, computed, onDeactivated } from 'vue'
import type { SetupContext } from 'vue'
import type { SceneMeasureProps, SceneMeasureEmits } from './types'
import { useScene } from '@mapgis/webclient-vue3-cesium-hooks'
import {
  MeasureLengthTool,
  MeasureAreaTool,
  TriangulationTool,
  MeasureSlopeTool,
  AngulationTool
} from '@mapgis/webclient-cesium-plugin'

export const useSceneMeasure = (
  props: SceneMeasureProps,
  emit: SetupContext<SceneMeasureEmits>['emit'],
  basicMeasureRef
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { Cesium, viewer } = useScene()

  // 状态数据
  const state = reactive({
    // 量算功能项
    measureItems: props.measureItems,
    // 是否显示实时面积、距离量算结果(贴地距离、贴地面积)
    realtime: props.realtime,
    // 绘制样式
    measureStyle: props.measureStyle,
    // 是否连续绘制
    continueDrawing: props.continueDrawing,
    // 是否显示多个量算结果
    multiple: props.multiple,
    // 当前激活的量算项id
    activeId: undefined,
    // 量算结果
    measureResult: undefined
  })

  // 当前量算工具
  let currentMeasureTool

  const defaultMeasureItems = [
    { id: 'length', label: '空间距离' },
    { id: 'area', label: '空间面积' },
    {
      id: 'stick-length',
      label: '贴地距离',
      icon: '<svg t="1638933339434" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="7017" width="200" height="200"><path d="M98.6 98.2h50v830h-50z" p-id="7018" ></path><path d="M98.6 877.5H928v50H98.6z m477.5-84.7c-29.1 0-53.9-16.6-73.6-49.3-14.8-24.6-26.2-56.7-37.2-87.7-24.7-69.7-45-119-81.2-119-38.9 0-91.8 24.3-152.8 70.2-48.1 36.2-84 73.1-84.3 73.4l-36-34.8c1.5-1.6 38.5-39.7 89.6-78.2 71-53.5 132.7-80.6 183.4-80.6 34.2 0 63.1 18.4 85.9 54.6 17.6 28 30.2 63.4 42.4 97.7 18 50.8 36.7 103.4 63.5 103.7 1.7-0.6 18.4-7.8 46.9-82.4 20.3-53.2 40.6-123.9 60.2-192.3 20.2-70.4 41-143.1 62.2-197.2 20.1-51.5 46.2-104.1 87-104.1H928v50h-95.1c-1.3 0.6-7.2 4.3-16.8 20.2-8.5 14.1-17.8 34.5-27.6 60.6-19.2 51-38.6 118.7-57.4 184.3-20.7 72.3-42.2 147.1-64.3 203.3-21 53.2-48.1 107.6-90.7 107.6z" p-id="7019" "></path></svg>',
      unit: undefined,
      unitOptions: [],
      action: _stickLengthMeasure
    },
    {
      id: 'stick-area',
      label: '贴地面积',
      icon: '<svg t="1638932551716" class="icon" viewBox="0 0 1255 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2635" width="14" height="14"><path d="M155.791637 754.376488l1056.914077 186.369394a41.879297 41.879297 0 1 1-14.546858 82.470251l-1154.616129-203.590787a42.401157 42.401157 0 0 1-10.029505-3.098547A41.862989 41.862989 0 0 1 0.032616 775.495526V42.705679a41.879297 41.879297 0 1 1 83.742286 0v693.340462l539.163331-196.186893a20.929864 20.929864 0 1 1 14.318545 39.335228z" p-id="2636"></path><path d="M615.615879 258.625419l602.8303 150.475183L615.615879 597.867293 195.632416 428.409437l419.983463-169.784018z" p-id="2637"></path><path d="M383.958787 121.604448c58.432056-12.52465 63.960515 15.378574 137.787453 152.43216 3.163779 5.870929 30.20267 138.619168 91.912663 138.619168 57.208946 0 179.911372-132.976552 183.172999-138.619168 40.378948-70.565311 34.328629-136.711116 104.926556-115.608386s115.412688 25.505927 185.651837 199.611602q5.642616 14.024998 131.035884 47.097901l-4.2075 15.93305a4.46843 4.46843 0 0 1 0.88064 8.284534l-270.470459 137.656988a952.949702 952.949702 0 0 0-228.737936 162.820444l-11.415696 10.910144a115.265915 115.265915 0 0 1-162.967217-3.082238 120.491042 120.491042 0 0 1-6.882034-7.827906 907.939242 907.939242 0 0 0-181.672651-171.626838l-148.567132-105.758271a20.92334 20.92334 0 0 1 5.120756-36.77485q44.700605-15.949358 56.328306-27.903223c16.079823-16.536451 59.671475-253.656769 118.103531-266.165111z" p-id="2638" ></path><path d="M383.958787 121.604448c58.432056-12.52465 98.077138 12.60619 137.787453 152.43216 21.200579 74.77281 65.705486 138.619168 91.912663 138.619168 57.208946 0 85.161094-90.526471 99.479638-138.619168 21.559358-72.717985 96.430017-201.519654 188.815615-201.519654s130.269402 59.573626 234.837179 241.670289c50.131214 87.281151 119.489723 80.333885 117.05981 98.468533q-53.523307 24.95145-351.945913 176.796518l-245.910404 54.273481a188.619917 188.619917 0 0 1-70.973015 1.956977l-25.848397-4.240116a322.11833 322.11833 0 0 1-114.825596-42.303308q-247.492293-149.627161-275.949993-165.706985c15.003486-5.039214 26.565956-18.460812 40.150634-31.963949 86.971297-113.357863 81.524379-247.541218 175.410326-279.863946z" p-id="2639"></path><path d="M615.599571 412.003451q70.989322 114.303735 215.0391 114.303735t420.749945-112.526148L615.599571 729.816433 185.374598 443.054145q82.992111 41.357436 219.246599 41.357436t210.978374-72.40813z" p-id="2640"></path></svg>',
      unit: undefined,
      unitOptions: [],
      action: _stickAreaMeasure
    },
    {
      id: 'triangulation',
      label: '三角',
      icon: 'mapgis-sanjiaoceliang',
      unit: undefined,
      unitOptions: [],
      action: _triangulationMeasure
    },
    {
      id: 'slope',
      label: '坡度',
      icon: '<svg t="1748423522183" class="icon" viewBox="0 0 1025 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="13019" width="14" height="14"><path d="M89.6 977.6c-49.6 0-89.6-38.4-89.6-88v-1.6c0-24 9.6-46.4 25.6-64L788.8 60.8c19.2-20.8 52.8-20.8 73.6-1.6l1.6 1.6c20.8 19.2 20.8 52.8 1.6 73.6l-1.6 1.6-340.8 342.4c12.8 3.2 22.4 11.2 28.8 22.4l196.8 340.8c4.8 8 8 19.2 8 28.8h214.4c28.8 0 52.8 24 54.4 54.4 0 28.8-24 52.8-54.4 54.4l-881.6-1.6z m43.2-107.2h512L462.4 555.2c-3.2-3.2-4.8-6.4-6.4-9.6L132.8 870.4z" p-id="13020"></path></svg>',
      unit: undefined,
      unitOptions: [],
      action: _slopeMeasure
    },
    {
      id: 'azimuth',
      label: '方位角',
      icon: '<svg t="1748423819498" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="14223" width="14" height="14"><path d="M904.3 316.7L315.5 905.6c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L949.6 362c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0zM351.5 95.9v772.8c0 17.7 14.3 32 32 32s32-14.3 32-32V95.9c0-17.7-14.3-32-32-32s-32 14.3-32 32z m9.3 22.5l90.4 90.4c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-90.4-90.4c-12.5-12.5-32.8-12.5-45.3 0-12.5 12.6-12.5 32.8 0 45.3z m0-45.2l-90.4 90.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0l90.4-90.4c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0z m281.6 519.9c-0.4-0.6-46.1-65.3-100.7-87.5l-0.2-0.1c-62.8-26.4-132.9-10.8-133.6-10.7l-7.1-31.2c3.3-0.7 80.9-18 153.1 12.3 63.4 25.8 112.7 95.9 114.8 98.8l-26.3 18.4z" p-id="14224"></path></svg>',
      unit: undefined,
      unitOptions: [],
      action: _azimuthMeasure
    },
    {
      id: 'intersection',
      label: '夹角',
      icon: '<svg t="1748423933468" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="15297" width="14" height="14"><path d="M934.186667 548.522667c-10.154667-20.266667-32.981333-30.421333-55.808-20.266667l-210.602667 96.426667c-73.557333-126.890667-205.482667-215.68-360.277333-228.394667V246.613333l45.653333 45.653334c12.714667 7.637333 20.309333 10.154667 27.946667 10.154666 7.594667 0 17.749333-2.56 22.826666-10.154666a32.170667 32.170667 0 0 0 0-45.653334L294.826667 137.514667a32.170667 32.170667 0 0 0-45.653334 0L137.472 246.613333a32.170667 32.170667 0 0 0 0 45.653334 32.170667 32.170667 0 0 0 45.653333 0l45.653334-45.653334v608.938667c0 15.232 7.68 27.904 17.792 35.498667a40.96 40.96 0 0 0 22.826666 7.637333c5.12 0 12.714667-2.56 17.749334-5.12l357.76-164.906667 60.885333-27.904 210.602667-96.426666c20.309333-10.112 27.904-32.938667 17.749333-55.808zM312.576 794.624v-329.813333c126.848 12.672 235.946667 86.272 299.392 190.293333l-299.392 139.52z" p-id="15298"></path></svg>',
      unit: undefined,
      unitOptions: [],
      action: _intersectionMeasure
    }
  ]

  // 初始化默认的测量功能项
  if (!state.measureItems || state.measureItems.length === 0) {
    state.measureItems = [...defaultMeasureItems]
  } else {
    // 如果存在传入的内置ID，则完整填充默认的测量功能项
    state.measureItems = state.measureItems.map(item => {
      const defaultItem = defaultMeasureItems.find(defaultItem => defaultItem.id === item.id)
      return defaultItem ? { ...defaultItem, ...item } : item
    })
  }

  // 是否显示实时量算开关
  const showRuntimeResultSwitch = computed(() => {
    return ['stick-length', 'stick-area'].includes(state.activeId)
  })

  /**
   * @description 公共属性
   */
  const commonOptions = computed(() => {
    const { lineColor, lineWidth } = state.measureStyle

    return {
      // 是否连续绘制，true：是，false：否
      isContinueDraw: state.continueDrawing,
      // 是否显示多个量算结果
      isMultiple: state.multiple,
      // 是否显示实时距离量算结果
      showRuntimeResult: state.realtime,
      // label的字体以及大小
      font: '14pt 楷体',
      // label的字体颜色
      fillColor: new Cesium.Color(1.0, 1.0, 1.0, 1.0),
      // label文字线框的颜色
      outlineColor: new Cesium.Color(1.0, 1.0, 0.0, 0.5),
      // label的外轮廓边线
      outlineWidth: lineWidth,
      // label的摆放位置
      verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
      // 是否显示label的背景
      showBackground: true,
      backgroundColor: new Cesium.Color(0, 0.6, 0.1, 0.4),
      // 量算点样式
      pointStyle: {
        color: Cesium.Color.RED,
        pixelSize: 10
      },
      // 点颜色,坡度和三角量算需要
      pointColor: Cesium.Color.RED,
      // 量算线样式
      lineStyle: {
        material: new Cesium.PolylineGlowMaterialProperty({
          glowPower: lineWidth / 10,
          color: new Cesium.Color.fromCssColorString(lineColor)
        }),
        depthFailMaterial: new Cesium.PolylineGlowMaterialProperty({
          glowPower: lineWidth / 10,
          color: new Cesium.Color.fromCssColorString(lineColor)
        })
      }
    }
  })

  onBeforeUnmount(() => {
    clearState()
  })

  onDeactivated(() => {
    clearState()
  })

  /**
   * 更新激活的量算功能项
   *
   * @param itemId 激活的量算功能项id
   */
  function updateActiveMeasureItem(itemId) {
    basicMeasureRef.value.updateActiveMeasureItem(itemId)
  }

  /**
   * @description 点击清除按钮事件
   */
  function clearState() {
    if (basicMeasureRef.value) {
      basicMeasureRef.value.clearState()
    }
  }

  /**
   * @description 点击清除按钮激发的扩展的响应
   */
  function clearExtendedState() {
    _clearCurrentTool()
    state.activeId = ''
  }

  /**
   * @description 更新当前激活的量算Id
   */
  function handleItemChange(itemId) {
    state.activeId = itemId

    // 清除绘制内容，停止绘制工具
    _clearCurrentTool()
  }

  /**
   * @description 更新绘制样式
   */
  function handleStyleChange(style: object) {
    state.measureStyle = { ...style }
  }

  /**
   * @description 贴地长度量算
   */
  function _stickLengthMeasure() {
    const {
      isContinueDraw,
      isMultiple,
      showRuntimeResult,
      font,
      fillColor,
      outlineColor,
      outlineWidth,
      verticalOrigin,
      showBackground,
      backgroundColor,
      pointStyle,
      lineStyle
    } = commonOptions.value

    // 长度量算属性
    const options = {
      isContinueDraw,
      isMultiple,
      showRuntimeResult,
      font,
      fillColor,
      outlineColor,
      outlineWidth,
      verticalOrigin,
      showBackground,
      backgroundColor,
      pointStyle,
      lineStyle,
      // label 相对于设定点的偏移位置
      pixelOffset: new Cesium.Cartesian2(0, -4),
      // 地形贴地长度量算
      isTerrain: true,
      showMoreInfo: true,
      // 量测结果单位，可选"meters" | "kilometers"
      unit: 'meters',
      // 回调函数，返回量测结果
      callBack(_result, _positions) {
        _resetActiveMeasureItem()
      },
      // 量算完毕后提示框的回调函数，可以覆盖提示内容
      labelCallBack(currentLength, totalLength, label) {
        label.text =
          '前段长度：' +
          currentLength.toFixed(2).toString() +
          '米' +
          '\n' +
          '总长度' +
          totalLength.toFixed(2).toString() +
          '米'
      }
    }

    currentMeasureTool = new MeasureLengthTool(viewer, options)
    currentMeasureTool.startTool()
  }

  /**
   * @description 贴地面积量算
   */
  function _stickAreaMeasure() {
    const {
      isContinueDraw,
      isMultiple,
      showRuntimeResult,
      font,
      fillColor,
      outlineColor,
      outlineWidth,
      verticalOrigin,
      showBackground,
      backgroundColor,
      lineStyle
    } = commonOptions.value

    // 面积量算属性
    const options = {
      isContinueDraw,
      isMultiple,
      showRuntimeResult,
      font,
      fillColor,
      outlineColor,
      outlineWidth,
      verticalOrigin,
      showBackground,
      backgroundColor,
      // label 相对于设定点的偏移位置
      pixelOffset: new Cesium.Cartesian2(0, -4),
      // 地形贴地长度量算
      isTerrain: true,
      // 量算区域的绘制结果显示，区分地形、模型，为0代表在地形上绘制，为1代表在模型上绘制，为2代表同时在地形和模型上绘制
      classificationType: 2,
      lineStyle,
      areaColor: new Cesium.Color.fromCssColorString(state.measureStyle.fillColor),
      // 回调函数，返回量测结果
      callBack(_result, _positions) {
        _resetActiveMeasureItem()
      },
      // 量算完毕后提示框的回调函数，可以覆盖提示内容
      labelCallBack(result, label) {
        label.text = '当前面积：' + result.toFixed(2).toString() + '平方米'
      }
    }

    // 参考API: http://10.10.130.72:8086/static/modules/cesium/api/cesium-mapgis/MeasureAreaTool.html
    currentMeasureTool = new MeasureAreaTool(viewer, options)
    currentMeasureTool.startTool()
  }

  /**
   * @description 三角量算
   */
  function _triangulationMeasure() {
    const {
      isContinueDraw,
      isMultiple,
      showRuntimeResult,
      font,
      fillColor,
      outlineColor,
      outlineWidth,
      verticalOrigin,
      showBackground,
      backgroundColor,
      pointColor
    } = commonOptions.value

    const { lineColor } = state.measureStyle

    // 三角量算属性
    const options = {
      isContinueDraw,
      isMultiple,
      showRuntimeResult,
      font,
      fillColor,
      outlineColor,
      outlineWidth,
      verticalOrigin,
      showBackground,
      backgroundColor,
      lineColor: new Cesium.Color.fromCssColorString(lineColor),
      pointColor,
      // label 相对于设定点的偏移位置
      pixelOffset: new Cesium.Cartesian2(0, 50),
      // 是否显示详细信息。
      showMoreInfo: false,
      // 回调函数，返回量测结果
      callBack(_result, _positions) {
        _resetActiveMeasureItem()
      },
      // 量算完毕后提示框的回调函数，可以覆盖提示内容
      labelCallBack(result, label) {
        label.verticalLabelEntity.text = '高差：' + result.verticalDiatance.toFixed(2).toString() + '米'
        label.slantLabelEntity.text = '直线距离：' + result.slantDiatance.toFixed(2).toString() + '米'
        label.horizontalLabelEntity.text = '水平距离：' + result.horizontalDiatance.toFixed(2).toString() + '米'
        label.slopeLabelEntity.text = '坡度：' + result.slope.toFixed(2).toString() + ''
      }
    }
    // 参考API: http://10.10.130.72:8086/static/modules/cesium/api/cesium-mapgis/TriangulationTool.html
    currentMeasureTool = new TriangulationTool(viewer, options)
    currentMeasureTool.startTool()
  }

  /**
   * @description 坡度量算
   */
  function _slopeMeasure() {
    const {
      isContinueDraw,
      isMultiple,
      showRuntimeResult,
      font,
      fillColor,
      outlineColor,
      outlineWidth,
      verticalOrigin,
      showBackground,
      backgroundColor,
      pointColor
    } = commonOptions.value

    const { lineColor } = state.measureStyle

    const options = {
      isContinueDraw,
      isMultiple,
      showRuntimeResult,
      font,
      fillColor,
      outlineColor,
      outlineWidth,
      verticalOrigin,
      showBackground,
      backgroundColor,
      lineColor: new Cesium.Color.fromCssColorString(lineColor),
      pointColor,
      pixelOffset: new Cesium.Cartesian2(0, -4),
      // 回调函数，返回量测结果
      callBack(_result, _positions) {
        _resetActiveMeasureItem()
      },
      // 量算完毕后提示框的回调函数，可以覆盖提示内容
      labelCallBack(result, label) {
        label.text = '当前坡度：' + result.toFixed(2).toString() + '度'
      }
    }

    // 创建坡度量算工具
    // 参考API: http://10.10.130.72:8086/static/modules/cesium/api/cesium-mapgis/MeasureSlopeTool.html
    currentMeasureTool = new MeasureSlopeTool(viewer, options)
    currentMeasureTool.startTool()
  }

  /**
   * @description 角度量算工具
   * @param isFixAxis 是指南针模式还是量算夹角模式，true：指南针，false：夹角
   */
  function _angulationTool(isFixAxis: Boolean) {
    const {
      isContinueDraw,
      isMultiple,
      showRuntimeResult,
      font,
      fillColor,
      outlineColor,
      outlineWidth,
      verticalOrigin,
      showBackground,
      backgroundColor,
      pointStyle,
      lineStyle
    } = commonOptions.value

    const options = {
      isContinueDraw,
      isMultiple,
      showRuntimeResult,
      // 是指南针模式还是量算夹角模式，true：指南针，false：夹角
      isFixAxis,
      // 提示框样式
      labelStyle: {
        font,
        fillColor,
        outlineColor,
        outlineWidth,
        verticalOrigin,
        showBackground,
        backgroundColor,
        pixelOffset: new Cesium.Cartesian2(0, -4)
      },
      pointStyle,
      lineStyle,
      // 删除量算结果图标样式
      closePointStyle: {
        scale: 1.4
      },
      // 罗盘样式
      compassStyle: {
        material: new Cesium.ImageMaterialProperty({
          image:
            'data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBzdGFuZGFsb25lPSJubyI/PjwhRE9DVFlQRSBzdmcgUFVCTElDICItLy9XM0MvL0RURCBTVkcgMS4xLy9FTiIgImh0dHA6Ly93d3cudzMub3JnL0dyYXBoaWNzL1NWRy8xLjEvRFREL3N2ZzExLmR0ZCI+PHN2ZyB0PSIxNjYyNTQxNTk4MDk1IiBjbGFzcz0iaWNvbiIgdmlld0JveD0iMCAwIDEwMjQgMTAyNCIgdmVyc2lvbj0iMS4xIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHAtaWQ9IjY2ODYiIHdpZHRoPSIxMjgiIGhlaWdodD0iMTI4IiB4bWxuczp4bGluaz0iaHR0cDovL3d3dy53My5vcmcvMTk5OS94bGluayI+PHBhdGggZD0iTTkxMi43MjE5MiA1MDEuOTEzNmwtNTguMjI0NjQtNy43ODI0Yy00LjMzMTUyLTgzLjQ5Njk2LTM4LjgxOTg0LTE1OS4wOTg4OC05Mi42ODIyNC0yMTYuMjU4NTZsNDEuMDExMi00MS4wMTEyYTEwLjIyOTc2IDEwLjIyOTc2IDAgMSAwLTE0LjQ3OTM2LTE0LjQ3OTM2bC00MS4wMTEyIDQxLjAxMTJjLTU3LjM4NDk2LTU0LjA2NzItMTMzLjM0NTI4LTg4LjU5NjQ4LTIxNy4yMjExMi05Mi43MTI5NmwtNy45NTY0OC01OS40MDIyNGExMC4yNTAyNCAxMC4yNTAyNCAwIDAgMC0yMC4zMDU5MiAwbC03Ljk2NjcyIDU5LjU0NTZjLTgyLjkyMzUyIDQuNjM4NzItMTU3Ljk5Mjk2IDM5LjAxNDQtMjE0LjgyNDk2IDkyLjU1OTM2bC00MS4wMTEyLTQxLjAxMTJhMTAuMjI5NzYgMTAuMjI5NzYgMCAxIDAtMTQuNDc5MzYgMTQuNDc5MzZsNDEuMDExMiA0MS4wMTEyYy01My43OTA3MiA1Ny4wNzc3Ni04OC4yNDgzMiAxMzIuNTU2OC05Mi42NjE3NiAyMTUuOTEwNGwtNjAuNjQxMjggOC4xNDA4YTEwLjI0IDEwLjI0IDAgMCAwIDAgMjAuMjk1NjhsNjAuNjQxMjggOC4xMjAzMmM0LjQyMzY4IDgzLjMyMjg4IDM4Ljg3MTA0IDE1OC43NjA5NiA5Mi42NDEyOCAyMTUuODE4MjRsLTQxLjAwMDk2IDQxLjAwMDk2YTEwLjIyOTc2IDEwLjIyOTc2IDAgMSAwIDE0LjQ3OTM2IDE0LjQ3OTM2bDQxLjAwMDk2LTQxLjAwMDk2YzU2LjgzMiA1My41NTUyIDEzMS45MDE0NCA4Ny45MzA4OCAyMTQuODI0OTYgOTIuNTc5ODRsNy45ODcyIDU5LjUwNDY0YTEwLjI0IDEwLjI0IDAgMCAwIDIwLjI5NTY4IDAuMDEwMjRsNy45NTY0OC01OS4zNTEwNGM4My44ODYwOC00LjEwNjI0IDE1OS44NTY2NC0zOC42NDU3NiAyMTcuMjQxNi05Mi43MjMybDQxLjAwMDk2IDQxLjAwMDk2YTEwLjIwOTI4IDEwLjIwOTI4IDAgMCAwIDE0LjQ3OTM2IDAgMTAuMjI5NzYgMTAuMjI5NzYgMCAwIDAgMC0xNC40NzkzNmwtNDEuMDAwOTYtNDEuMDAwOTZjNTMuODMxNjgtNTcuMTM5MiA4OC4zMDk3Ni0xMzIuNzAwMTYgOTIuNjYxNzYtMjE2LjE0NTkybDU4LjIyNDY0LTcuODAyODhhMTAuMjUwMjQgMTAuMjUwMjQgMCAwIDAgMC4wMTAyNC0yMC4zMDU5MnogbS03OC45NzA4OC0xMC41NTc0NGwtMzUuMjc2OC00LjcyMDY0Yy0xMi4xMjQxNi0xMzcuNTIzMi0xMjMuMjM4NC0yNDguMzQwNDgtMjYwLjg2NC0yNTkuOTkzNmwtNC43MjA2NC0zNS4yNDYwOGMxNjEuMTY3MzYgOS43ODk0NCAyOTAuNTgwNDggMTM4LjkxNTg0IDMwMC44NjE0NCAyOTkuOTYwMzJ6IG0tMzg5Ljc3NTM2LTM0LjA4ODk2TDI0OC45ODU2IDQ4My40MzA0YzYuMjQ2NC01Ny45OTkzNiAzMS41Njk5Mi0xMTAuNjUzNDQgNjkuNTM5ODQtMTUxLjYxMzQ0bDEyNS40NTAyNCAxMjUuNDUwMjR6TTMzMy4wMTUwNCAzMTcuMzQ3ODRjNDAuNzA0LTM3Ljc0NDY0IDkyLjk2ODk2LTYyLjk3NiAxNTAuNTU4NzItNjkuNDE2OTZMNDU3LjYxNTM2IDQ0MS45NTg0IDMzMy4wMTUwNCAzMTcuMzQ3ODR6IG0xMjQuNDc3NDQgMjY0LjgzNzEybDI2LjAxOTg0IDE5My45MjUxMmMtNTguMzg4NDgtNi40NjE0NC0xMTAuNjYzNjgtMzEuMjkzNDQtMTUxLjE2Mjg4LTY4Ljc3MTg0bDEyNS4xNDMwNC0xMjUuMTUzMjh6TTMxNy44NzAwOCA2OTIuODU4ODhjLTM3LjcwMzY4LTQwLjc0NDk2LTYyLjYxNzYtOTMuMzk5MDQtNjguODk0NzItMTUyLjE4Njg4bDE5NC45NTkzNiAyNi4xMjIyNC0xMjYuMDY0NjQgMTI2LjA2NDY0eiBtMTMzLjc5NTg0LTE4MC44NDg2NGMwLTMzLjkyNTEyIDI3LjU5NjgtNjEuNTMyMTYgNjEuNTMyMTYtNjEuNTMyMTZzNjEuNTMyMTYgMjcuNjA3MDQgNjEuNTMyMTYgNjEuNTMyMTYtMjcuNTk2OCA2MS41MzIxNi02MS41MzIxNiA2MS41MzIxNi02MS41MzIxNi0yNy42MDcwNC02MS41MzIxNi02MS41MzIxNnogbTg4Ljc2MDMyLTI2NC4zNDU2YzU4LjY0NDQ4IDYuMDEwODggMTExLjgwMDMyIDMxLjM2NTEyIDE1My4wMzY4IDY5LjU5MTA0TDU2Ni43MzI4IDQ0My45OTYxNmwtMjYuMzA2NTYtMTk2LjMzMTUyeiBtMjYuMjk2MzIgMzMyLjM1OTY4TDY5My40NzMyOCA3MDYuNzY0OGMtNDEuMjQ2NzIgMzguMjI1OTItOTQuMzkyMzIgNjMuNTgwMTYtMTUzLjA0NzA0IDY5LjU5MTA0bDI2LjI5NjMyLTE5Ni4zMzE1MnogbTE1LjQ0MTkyLTEzLjUyNzA0bDE5NS4yNDYwOC0yNi4xNTI5NmMtNi4yMDU0NCA1OC4yMjQ2NC0zMS40Nzc3NiAxMTAuOTYwNjQtNjkuNDY4MTYgMTUxLjk0MTEyTDU4Mi4xNjQ0OCA1NjYuNDk3Mjh6IG0tMC4xNjM4NC0xMDguODIwNDhsMTI1Ljk0MTc2LTEyNS45NDE3NmMzOC4wMjExMiA0MS4wMjE0NCA2My4zMDM2OCA5My44MDg2NCA2OS40ODg2NCAxNTIuMDg0NDhsLTE5NS40MzA0LTI2LjE0MjcyeiBtLTcwLjEyMzUyLTI2Ni45MTU4NGwwLjI1Ni0wLjAxMDI0IDMyLjkxMTM2IDI0NS42NzgwOGE4MS41NDExMiA4MS41NDExMiAwIDAgMC02Ni4xOTEzNiAxLjE5ODA4bDMzLjAyNC0yNDYuODY1OTJ6IG0tMjAuNzY2NzIgMC44MDg5NmwtNC43MjA2NCAzNS4yODcwNGMtMTM2LjE0MDggMTIuNjk3Ni0yNDYuMjUxNTIgMTIzLjE1NjQ4LTI1OC40NDczNiAyNTkuMzk5NjhsLTM1LjI3NjggNC43MzA4OGMxMC40MDM4NC0xNjAuMDcxNjggMTM4LjUwNjI0LTI4OC40OTE1MiAyOTguNDQ0OC0yOTkuNDE3NnpNMTkxLjg5NzYgNTEyLjAyMDQ4bDAuMDEwMjQtMC4yNjYyNCAyNDYuNDI1Ni0zMy4wNjQ5NmE4MS40MDggODEuNDA4IDAgMCAwLTcuMTQ3NTIgMzMuMzIwOTYgODEuNDA4IDgxLjQwOCAwIDAgMCA3LjE2OCAzMy4zNjE5MmwtMjQ2LjQ0NjA4LTMzLjAyNC0wLjAxMDI0LTAuMzI3Njh6IG0wLjc2OCAyMS4wOTQ0bDM1LjMzODI0IDQuNzMwODhDMjQwLjM1MzI4IDY3Ni4wMzQ1NiAzNDguMjYyNCA3ODQuMjYxMTIgNDg2LjMyODMyIDc5Ny4wODE2bDQuNzUxMzYgMzUuMzg5NDRjLTE1OS44OTc2LTEwLjkzNjMyLTI4Ny45Nzk1Mi0xMzkuMzE1Mi0yOTguNDE0MDgtMjk5LjM1NjE2eiBtMzE5LjQ1NzI4IDMwMC4xNzUzNmwtMC4yNzY0OC0wLjAxMDI0LTMzLjEzNjY0LTI0Ni45NjgzMmE4MS4zNDY1NiA4MS4zNDY1NiAwIDAgMCA2Ni4zMzQ3MiAxLjI1OTUybC0zMi45MjE2IDI0NS43MTkwNHogbTIwLjc1NjQ4LTAuNjM0ODhsNC43MzA4OC0zNS4yNzY4YzEzNy41OTQ4OC0xMS42NTMxMiAyNDguNjU3OTItMTIyLjM2OCAyNjAuODUzNzYtMjU5Ljg1MDI0bDM1LjI4NzA0LTQuNzMwODhjLTEwLjM0MjQgMTYwLjk5MzI4LTEzOS43MzUwNCAyOTAuMDU4MjQtMzAwLjg3MTY4IDI5OS44NTc5MnogbTU1LjMyNjcyLTI4Ny42MzEzNmE4MS41NDExMiA4MS41NDExMiAwIDAgMCAwLjA5MjE2LTY1Ljg0MzJsMjQ1Ljg4Mjg4IDMyLjg5MDg4LTI0NS45NzUwNCAzMi45NTIzMnoiIHAtaWQ9IjY2ODciPjwvcGF0aD48L3N2Zz4='
        })
      },
      // 是否显示罗盘
      showCompass: true,
      // 回调函数，返回量测结果
      callBack(_angle, _positions) {
        _resetActiveMeasureItem()
      },
      // 量算完毕后提示框的回调函数，可以覆盖提示内容
      labelCallBack(angle, label) {
        label.text = '量算角度为：' + angle.toFixed(2).toString() + '度'
      }
    }

    // 参考API: http://10.10.130.72:8086/static/modules/cesium/api/cesium-mapgis/AngulationTool.html
    currentMeasureTool = new AngulationTool(viewer, options)
    currentMeasureTool.startTool()
  }

  /**
   * @description 方位角量算
   */
  function _azimuthMeasure() {
    _angulationTool(true)
  }

  /**
   * @description 夹角量算
   */
  function _intersectionMeasure() {
    _angulationTool(false)
  }

  // 清除当前激活的量算工具的所有量算结果
  function _clearCurrentTool() {
    if (currentMeasureTool) {
      currentMeasureTool.clear()
      // stopTool方法参数isKeepResult是否保留测量结果。默认为false不保留测量结果。
      currentMeasureTool.stopTool(false)
    }
  }

  function _resetActiveMeasureItem() {
    if (!state.continueDrawing) {
      basicMeasureRef.value.updateActiveMeasureItem('')
    }
  }

  return {
    ...toRefs(state),
    showRuntimeResultSwitch,
    updateActiveMeasureItem,
    clearState,
    clearExtendedState,
    handleItemChange,
    handleStyleChange
  }
}
