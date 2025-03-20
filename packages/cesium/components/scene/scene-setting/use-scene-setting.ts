import { reactive, watch, onMounted, toRefs, toRaw } from 'vue'
import type { SetupContext } from 'vue'
import type { SceneSettingProps, SceneSettingEmits } from './types'
import { useScene } from '@mapgis/client-vue-cesium-utils'

export const useSceneSetting = (props: SceneSettingProps, emit: SetupContext<SceneSettingEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { viewer } = useScene()

  const state = reactive({
    // 地球
    earth: props.earth,
    // 大气效果（天空大气效果，区别与showGroundAtmosphere地面大气效果）
    skyAtmosphere: props.skyAtmosphere,
    // 阴影效果
    shadow: props.shadow,
    // 深度检测
    depthTest: props.depthTest,
    // 帧率
    fps: props.fps,
    // 时间轴
    timeline: props.timeline,
    // 罗盘
    compass: props.compass,
    // 缩放
    zoom: props.zoom,
    // 视图模式
    viewMode: props.viewMode,
    // 颜色校正
    colorCorrection: props.colorCorrection,
    // 亮度
    brightness: props.brightness,
    // 对比度
    contrast: props.contrast,
    // 色调
    hue: props.hue,
    // 饱和度
    saturation: props.saturation,
    // 曝光度
    exposure: props.exposure,
    // 地表自适应透明
    adaptiveTransparency: props.adaptiveTransparency,
    // 地表自适应透明参数
    adaptiveTransparencyParams: { ...props.adaptiveTransparencyParams },
    // 地下模式
    underground: props.underground,
    // 地下模式参数
    undergroundParams: { ...props.undergroundParams },
    // 视野角度
    fov: props.fov
  })

  // 创建地表透明度对象
  const globalIndependentTranslucency = new globalThis.zondy.cesium.GlobeIndependentTranslucency(viewer)

  watch(
    () => state.earth,
    val => {
      setEarth(val)
    }
  )

  watch(
    () => state.skyAtmosphere,
    val => {
      setSkyAtmosphere(val)
    }
  )

  watch(
    () => state.shadow,
    val => {
      setShadow(val)
    }
  )

  watch(
    () => state.depthTest,
    val => {
      setDepthTest(val)
    }
  )

  watch(
    () => state.fps,
    val => {
      setFPS(val)
    }
  )

  watch(
    () => state.timeline,
    val => {
      setTimeline(val)
    }
  )

  watch(
    () => state.compass,
    val => {
      setCompass(val)
    }
  )

  watch(
    () => state.zoom,
    val => {
      setZoom(val)
    }
  )

  watch(
    () => state.viewMode,
    val => {
      setViewMode(val)
    }
  )

  watch(
    () => state.colorCorrection,
    val => {
      setColorCorrection(val)
    }
  )

  watch(
    () => state.brightness,
    val => {
      setBrightness(val)
    }
  )

  watch(
    () => state.contrast,
    val => {
      setContrast(val)
    }
  )

  watch(
    () => state.hue,
    val => {
      setHue(val)
    }
  )

  watch(
    () => state.saturation,
    val => {
      setSaturation(val)
    }
  )

  watch(
    () => state.exposure,
    val => {
      setExposure(val)
    }
  )

  watch(
    () => state.adaptiveTransparency,
    val => {
      setAdaptiveTransparency(val)
    }
  )

  watch(
    () => state.adaptiveTransparencyParams,
    val => {
      setAdaptiveTransparencyParams(val)
    },
    {
      deep: true
    }
  )

  watch(
    () => state.underground,
    val => {
      setUnderground(val)
    }
  )

  watch(
    () => state.undergroundParams,
    val => {
      setUndergroundParams(val)
    },
    {
      deep: true
    }
  )

  watch(
    () => state.fov,
    val => {
      setFOV(val)
    }
  )

  onMounted(() => {
    refresh()
  })

  /**
   * 刷新场景配置，动态地从viewer中获取配置，并更新到state中
   */
  function refresh() {
    state.earth = getEarth()
    state.skyAtmosphere = getSkyAtmosphere()
    state.shadow = getShadow()
    state.depthTest = getDepthTest()
    state.fps = getFPS()
    state.timeline = getTimeline()
    state.compass = getCompass()
    state.zoom = getZoom()
    state.viewMode = getViewMode()
    state.colorCorrection = getColorCorrection()
    state.brightness = getBrightness()
    state.contrast = getContrast()
    state.hue = getHue()
    state.saturation = getSaturation()
    state.exposure = getExposure()
    state.adaptiveTransparency = getAdaptiveTransparency()
    state.adaptiveTransparencyParams = getAdaptiveTransparencyParams()
    state.underground = getUnderground()
    state.undergroundParams = getUndergroundParams()
    state.fov = getFOV()
  }

  /**
   * 设置场景配置，动态地更新到viewer中
   */
  function setSettingConfig(config) {
    if (config) {
      for (const key in config) {
        if (state.hasOwnProperty(key)) {
          state[key] = config[key]
        }
      }
    }
  }

  /**
   * 获取场景配置，动态地从viewer中获取配置
   */
  function getSettingConfig() {
    refresh()
    return toRaw(state)
  }

  function setEarth(config) {
    if (config !== undefined) {
      viewer.scene.globe.show = config
    }
  }

  function getEarth() {
    return viewer.scene.globe.show
  }

  function setSkyAtmosphere(config) {
    if (config !== undefined) {
      viewer.scene.skyAtmosphere.show = config
    }
  }

  function getSkyAtmosphere() {
    return viewer.scene.skyAtmosphere.show
  }

  function setShadow(config) {
    if (config !== undefined) {
      viewer.scene.shadows = config
    }
  }

  function getShadow() {
    return viewer.scene.shadows
  }

  function setDepthTest(config) {
    if (config !== undefined) {
      viewer.scene.globe.depthTestAgainstTerrain = config
    }
  }

  function getDepthTest() {
    return viewer.scene.globe.depthTestAgainstTerrain
  }

  function setFPS(config) {
    if (config !== undefined) {
      viewer.scene.debugShowFramesPerSecond = config
    }
  }

  function getFPS() {
    return viewer.scene.debugShowFramesPerSecond
  }

  function setTimeline(config) {
    if (config !== undefined) {
      if (config) {
        const list = document.getElementsByClassName('cesium-viewer-timelineContainer')
        if (list.length > 0) {
          list[0].parentNode.removeChild(list[0])
        }
        const viewerContainer = viewer.container
        const timelineContainer = document.createElement('div')
        timelineContainer.className = 'cesium-viewer-timelineContainer'
        timelineContainer.style.cssText = 'left:0px;right:0px'
        viewerContainer.appendChild(timelineContainer)
        const timeline = new globalThis.Cesium.Timeline(timelineContainer, viewer.clock)
        timeline.addEventListener(
          'settime',
          e => {
            const clock = e.clock
            clock.currentTime = e.timeJulian
            clock.shouldAnimate = false
          },
          false
        )
        timeline.zoomTo(viewer.clock.startTime, viewer.clock.stopTime)
      } else {
        const list = document.getElementsByClassName('cesium-viewer-timelineContainer')
        if (list.length > 0) {
          list[0].parentNode.removeChild(list[0])
        }
      }
    }
  }

  function getTimeline() {
    return document.getElementsByClassName('cesium-viewer-timelineContainer').length > 0
  }

  function setCompass(config) {
    if (config !== undefined) {
      if (viewer.cesiumNavigation) {
        viewer.cesiumNavigation.destroy()
      }
      if (config === true || state.zoom === true) {
        const options = { enableCompass: config, enableZoomControls: state.zoom || false }
        viewer.createNavigationTool(options)

        console.log(viewer.cesiumNavigation)
      }
    }
  }

  function getCompass() {
    if (viewer.cesiumNavigation) {
      return viewer.CesiumNavigation.options.enableCompass
    }
    return false
  }

  function setZoom(config) {
    if (config !== undefined) {
      if (viewer.cesiumNavigation) {
        viewer.cesiumNavigation.destroy()
      }
      if (config === true || state.compass === true) {
        const options = { enableCompass: state.compass || false, enableZoomControls: state.zoom }
        viewer.createNavigationTool(options)
      }
    }
  }

  function getZoom() {
    if (viewer.cesiumNavigation) {
      return viewer.CesiumNavigation.options.enableZoomControls
    }
    return false
  }

  function setViewMode(config) {
    if (config !== undefined) {
      if (config === '2D') {
        viewer.scene.mode = globalThis.Cesium.SceneMode.SCENE2D
      } else if (config === '3D') {
        viewer.scene.mode = globalThis.Cesium.SceneMode.SCENE3D
      } else if (config === '2.5D') {
        viewer.scene.mode = globalThis.Cesium.SceneMode.COLUMBUS_VIEW
      }
    }
  }

  function getViewMode() {
    if (viewer.scene.mode === globalThis.Cesium.SceneMode.SCENE2D) {
      return '2D'
    } else if (viewer.scene.mode === globalThis.Cesium.SceneMode.SCENE3D) {
      return '3D'
    } else if (viewer.scene.mode === globalThis.Cesium.SceneMode.COLUMBUS_VIEW) {
      return '2.5D'
    }
  }

  function setColorCorrection(config) {
    if (config !== undefined) {
      viewer.scene.colorCorrection.enabled = config
    }
  }

  function getColorCorrection() {
    return viewer.scene.colorCorrection.enabled
  }

  function setBrightness(config) {
    if (config !== undefined) {
      if (viewer.scene.colorCorrection.enabled) {
        viewer.scene.brightness = config
      }
    }
  }

  function getBrightness() {
    return viewer.scene.brightness
  }

  function setContrast(config) {
    if (config !== undefined) {
      if (viewer.scene.colorCorrection.enabled) {
        viewer.scene.contrast = config
      }
    }
  }

  function getContrast() {
    return viewer.scene.contrast
  }

  function setHue(config) {
    if (config !== undefined) {
      if (viewer.scene.colorCorrection.enabled) {
        viewer.scene.hue = config
      }
    }
  }

  function getHue() {
    return viewer.scene.hue
  }

  function setSaturation(config) {
    if (config !== undefined) {
      if (viewer.scene.colorCorrection.enabled) {
        viewer.scene.saturation = config
      }
    }
  }

  function getSaturation() {
    return viewer.scene.saturation
  }

  function setExposure(config) {
    if (config !== undefined) {
      if (viewer.scene.colorCorrection.enabled) {
        viewer.scene.exposure = config
      }
    }
  }

  function getExposure() {
    return viewer.scene.exposure
  }

  function setFOV(config) {
    if (config !== undefined) {
      viewer.camera.frustum.fov = globalThis.Cesium.Math.toRadians(config)
    }
  }

  function getFOV() {
    return Math.round(globalThis.Cesium.Math.toDegrees(viewer.camera.frustum.fov))
  }

  function setAdaptiveTransparency(config) {
    if (config !== undefined) {
      // 因为地下模式和地表自适应都需要开启globalIndependentTranslucency.enabled，需要这里需要做好判断，只有都关闭的时候才关闭
      if (config) {
        globalIndependentTranslucency.enabled = true
      } else {
        if (!state.underground) {
          globalIndependentTranslucency.enabled = false
        }
      }

      updateAdaptiveTransparency()
    }
  }

  function getAdaptiveTransparency() {
    return state.adaptiveTransparency
  }

  function setAdaptiveTransparencyParams(config) {
    if (config !== undefined) {
      if (config.adaptiveTransparency) {
        updateAdaptiveTransparency()
      }
    }
  }

  function updateAdaptiveTransparency() {
    const { imageryLayers } = globalIndependentTranslucency

    // imageryLayers数组的长度大于0时，表示开启图层透明度独立控制，使用globeFaceAlphaByDistance设置地表自适应透明的值
    if (imageryLayers.length > 0) {
      globalIndependentTranslucency.globeFaceAlphaByDistance = new globalThis.Cesium.NearFarScalar(
        state.adaptiveTransparencyParams.distanceNear,
        0,
        state.adaptiveTransparencyParams.distanceFar,
        1
      )
    }
    // 否则，使用frontFaceAlphaByDistance设置地表自适应透明的值
    else {
      globalIndependentTranslucency.frontFaceAlphaByDistance = new globalThis.Cesium.NearFarScalar(
        state.adaptiveTransparencyParams.distanceNear,
        0,
        state.adaptiveTransparencyParams.distanceFar,
        1
      )
    }
  }

  function getAdaptiveTransparencyParams() {
    return {
      distanceNear: state.adaptiveTransparencyParams.distanceNear,
      distanceFar: state.adaptiveTransparencyParams.distanceFar
    }
  }

  function setUnderground(config) {
    if (config !== undefined) {
      // 开启地下模式的时候需要关闭碰撞检测
      viewer.scene.screenSpaceCameraController.enableCollisionDetection = !config

      // 因为地下模式和地表自适应都需要开启globalIndependentTranslucency.enabled，需要这里需要做好判断，只有都关闭的时候才关闭
      if (config) {
        globalIndependentTranslucency.enabled = true
      } else {
        if (!state.adaptiveTransparency) {
          globalIndependentTranslucency.enabled = false
        }
      }

      updateUnderground()
    }
  }

  function getUnderground() {
    return state.underground
  }

  function setUndergroundParams(config) {
    if (config !== undefined) {
      if (config.surfaceTransparency) {
        updateUnderground()
      }
    }
  }

  function getUndergroundParams() {
    return {
      surfaceTransparency: state.undergroundParams.surfaceTransparency,
      imageryAlphaIndependent: state.undergroundParams.imageryAlphaIndependent
    }
  }

  /**
   * 更新地表透明度
   * @returns
   */
  function updateUnderground() {
    // 地表透明度设置必须在开启地下模式后进行
    if (state.underground) {
      // 开启影像图层透明度独立控制，并且影像图层数大于1
      if (state.undergroundParams.imageryAlphaIndependent && viewer.imageryLayers._layers.length > 1) {
        const imageryLayers = []

        // i从1开始，因为第0个是Cesium初始底图
        for (let i = 1; i < viewer.imageryLayers._layers.length; i++) {
          imageryLayers.push(viewer.imageryLayers._layers[i])
        }

        globalIndependentTranslucency.imageryLayers = imageryLayers

        // 通过globeFaceAlpha设置球体透明度
        globalIndependentTranslucency.globeFaceAlpha = state.undergroundParams.surfaceTransparency
      } else {
        globalIndependentTranslucency.imageryLayers = []
        globalIndependentTranslucency.frontFaceAlpha = state.undergroundParams.surfaceTransparency
        globalIndependentTranslucency.backFaceAlpha = state.undergroundParams.surfaceTransparency
      }
    }
  }

  return { setSettingConfig, getSettingConfig, ...toRefs(state) }
}
