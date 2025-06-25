import { reactive, toRefs, onUnmounted, watch, onDeactivated } from 'vue'
import type { SetupContext } from 'vue'
import type { SceneRotateProps, SceneRotateEmits } from './types'
import { useScene, useMouseEvent } from '@mapgis/webclient-vue3-cesium-hooks'

export const useSceneRotate = (props: SceneRotateProps, emit: SetupContext<SceneRotateEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'props' and 'emit' variable starts being actually used in the future, please remove them.
  void props
  void emit

  // 状态数据
  const state = reactive({
    // 旋转模式
    rotateMode: 1,
    // 纬度
    latitude: 38,
    // 高度
    height: 20966848,
    // 旋转周期/环绕周期
    rotatePeriod: 60,
    // 鼠标拾取的中心点坐标
    coordinate: { longitude: 0, latitude: 0, height: 0 },
    // 是否循环动画
    isLoop: true,
    // 绕点旋转时，鼠标左键单击后移动鼠标，停止旋转
    moveToStop: true,
    // 鼠标拾取的中心点坐标字符串格式展示
    centerPointCoordinate: undefined
  })

  const { zondy, Cesium, viewer } = useScene()

  const { onClick, clearAllEvents } = useMouseEvent()

  // 绕点旋转实例化对象
  let rotatePointTool = null

  // 旋转速度,单位度/秒 360/rotatePeriod
  let speed = 360 / state.rotatePeriod

  watch(
    () => state.rotateMode,
    val => {
      rotateModeChange(val)
    }
  )

  watch(
    () => state.latitude,
    val => {
      if (val !== null) {
        setRotatePointToolValue('pitch', -1 * Cesium.Math.toRadians(val))
      }
    }
  )

  watch(
    () => state.height,
    val => {
      if (val !== null) {
        setRotatePointToolValue('distance', val)
      }
    }
  )

  watch(
    () => state.rotatePeriod,
    val => {
      if (val !== null) {
        speed = 360 / val
        setRotatePointToolValue('speed', speed)
      }
    }
  )

  onUnmounted(() => {
    clearState()
  })

  onDeactivated(() => {
    clearState()
  })

  function createRotatePointTool() {
    const { latitude, isLoop, height, moveToStop } = state

    rotatePointTool = new zondy.cesium.AnimationTool(viewer, {
      // 类型指定为point
      toolType: 'point',
      // 绕Z轴旋转角度，弧度值，初始化时有效。
      heading: 0,
      // 绕Y轴旋转，弧度值，可通过纬度值转化，可实时更改。
      pitch: -1 * Cesium.Math.toRadians(latitude),
      // 速度，度/秒。
      speed,
      // duration: 20,
      // 是否循环动画
      isLoop,
      // 旋转动画播放时间，默认为8秒，当速度较慢时会出现一圈还没转完就重新开始
      duration: 500,
      // 旋转中心点，设置为球心
      positions: new Cesium.Cartesian3(0, 0, 0),
      // 也可指定特定点
      // positions: Cesium.Cartesian3.fromDegrees(108.96044700955785, 34.21796237686321, 60.99772929683282),
      // 绕点旋转时，相机定位点的平移距离（沿着相机视角的相反方向）
      distance: height,
      // 绕点旋转时，移动鼠标，停止旋转
      moveToStop,
      // 场景旋转动画完成事件
      complete: () => {},
      // 绕点旋转时，每一帧的回调函数，暂停同时暂停返回结果
      onPositionCallback: (_result: any) => {}
    })
  }

  function rotateModeChange(rotateMode: number) {
    const { latitude, height } = state
    // 获取当前场景俯仰角和相机距离
    const pitch = viewer.camera.pitch
    const distance = viewer.camera.positionCartographic.height
    // 停止旋转
    stopRotate()
    setRotatePointToolValue('pitch', rotateMode === 1 ? -1 * Cesium.Math.toRadians(latitude) : pitch)
    setRotatePointToolValue('distance', rotateMode === 1 ? height : distance)
    setRotatePointToolValue('speed', speed)
  }

  function beginRotate() {
    const { rotateMode, coordinate, centerPointCoordinate } = state
    if (!rotatePointTool) {
      createRotatePointTool()
    }
    // 清除鼠标拾取事件
    clearAllEvents()
    if (rotateMode === 1) {
      setRotatePointToolValue('positions', new Cesium.Cartesian3(0, 0, 0))
      rotatePointTool.start()
    } else {
      // 获取当前场景俯仰角和相机距离
      const pitch = viewer.camera.pitch
      const distance = viewer.camera.positionCartographic.height
      setRotatePointToolValue('pitch', pitch)
      setRotatePointToolValue('distance', distance)

      // centerPointCoordinate初始化时为undefined，若有值则表示已经进行了拾取，此时使用coordinate中的值进，反之则使用当前屏幕中心点位置
      if (centerPointCoordinate) {
        setRotatePointToolValue(
          'positions',
          new Cesium.Cartesian3.fromDegrees(coordinate.longitude, coordinate.latitude, coordinate.height)
        )
      } else {
        const position = getCenterPosition()
        setRotatePointToolValue('positions', new Cesium.Cartesian3.fromDegrees(position[0], position[1], 0))
      }
      rotatePointTool.start()
    }
  }

  /**
   *  获取屏幕中心点位置
   * @returns [lon, lat]
   */
  function getCenterPosition() {
    const result = viewer.camera.pickEllipsoid(
      new Cesium.Cartesian2(viewer.canvas.clientWidth / 2, viewer.canvas.clientHeight / 2)
    )
    const curPosition = Cesium.Ellipsoid.WGS84.cartesianToCartographic(result)
    const lon = (curPosition.longitude * 180) / Math.PI
    const lat = (curPosition.latitude * 180) / Math.PI
    return [lon, lat]
  }

  function clearState() {
    // 清除鼠标事件
    clearAllEvents()
    // 停止旋转并清除旋转对象
    if (rotatePointTool) {
      stopRotate()
      rotatePointTool = null
    }
  }

  function setRotatePointToolValue(key: string, value: any) {
    if (!rotatePointTool) {
      createRotatePointTool()
    }
    rotatePointTool[key] = value
  }

  function pickCenterPointCoordinate() {
    onClick(e => {
      const cartesian = viewer.getCartesian3Position(e.position)
      const cartographic = Cesium.Cartographic.fromCartesian(cartesian)
      state.coordinate.longitude = Cesium.Math.toDegrees(cartographic.longitude)
      state.coordinate.latitude = Cesium.Math.toDegrees(cartographic.latitude)
      state.coordinate.height = parseFloat(cartographic.height.toFixed(3))

      // 通过拾取到的坐标组装中心点坐标展示内容
      const {
        coordinate: { longitude, latitude, height }
      } = state
      state.centerPointCoordinate = `${longitude.toFixed(4)}°,${latitude.toFixed(4)}°,${height}m`
    })
  }

  function stopRotate() {
    if (rotatePointTool && rotatePointTool._animationStatus !== 'stop') {
      rotatePointTool.stop()
    }
    // 清除鼠标拾取事件
    clearAllEvents()
  }

  return { ...toRefs(state), clearState, pickCenterPointCoordinate, beginRotate, stopRotate }
}
