import { reactive, watch, onMounted, toRefs, onActivated } from 'vue'
import type { SetupContext } from 'vue'
import type { SceneSettingProps, SceneSettingEmits } from './types'
import { useScene, useStatusbar, useTimeline } from '@mapgis/webclient-vue3-cesium-hooks'
import { cloneDeep } from 'lodash-es'

export const useSceneSetting = (props: SceneSettingProps, emit: SetupContext<SceneSettingEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { zondy, Cesium, viewer } = useScene()
  const { createStatusbar, destroyStatusbar, isStatusbarVisible } = useStatusbar()
  const { createTimeline, destroyTimeline, isTimelineVisible } = useTimeline()

  // 初始化state为空对象，稍后通过initState函数来设置初始值
  const state = reactive({
    // 地球
    earth: undefined,
    // 大气效果（天空大气效果，区别与showGroundAtmosphere地面大气效果）
    skyAtmosphere: undefined,
    // 阴影效果
    shadow: undefined,
    // 深度检测
    depthTest: undefined,
    // 帧率
    fps: undefined,
    // 时间轴
    timeline: undefined,
    // 罗盘
    compass: undefined,
    // 缩放
    zoom: undefined,
    // 状态栏
    statusbar: undefined,
    // 视图模式
    viewMode: undefined,
    // 颜色校正
    colorCorrection: undefined,
    // 亮度
    brightness: undefined,
    // 对比度
    contrast: undefined,
    // 色调
    hue: undefined,
    // 饱和度
    saturation: undefined,
    // 曝光度
    exposure: undefined,
    // 地表自适应透明
    adaptiveTransparency: props.adaptiveTransparency,
    // 地表自适应透明参数
    adaptiveTransparencyParams: { ...props.adaptiveTransparencyParams },
    // 地下模式
    underground: props.underground,
    // 地下模式参数
    undergroundParams: { ...props.undergroundParams },
    // 视野角度
    fov: undefined,
    //光照
    lighting: undefined,
    // 光照颜色
    lightColor: undefined,
    // 光照强度
    lightIntensity: undefined,
    // 光照模式
    lightMode: undefined,
    // 太阳
    sun: undefined,
    // 月亮
    moon: undefined,
    // 天空盒
    skyBox: undefined,
    // 云层
    cloud: props.cloud,
    // 云层参数
    cloudParams: { ...props.cloudParams },
    // 雨
    rain: props.rain,
    // 雨参数
    rainParams: { ...props.rainParams },
    // 雪
    snow: props.snow,
    // 雪参数
    snowParams: { ...props.snowParams },
    // 雾
    fog: props.fog,
    // 雾参数
    fogParams: { ...props.fogParams },
    // 雾化
    fogEffect: undefined,
    // 雾化参数
    fogEffectParams: props.fogEffectParams || {},
    // 黑白照片
    blackAndWhite: props.blackAndWhite,
    // 夜视效果
    nightVision: props.nightVision,
    // 场景泛光
    bloom: undefined,
    // 泛光亮度
    bloomBrightness: undefined,
    // 泛光对比度
    bloomContrast: undefined
  })

  // 创建地表透明度对象
  const globalIndependentTranslucency = new zondy.cesium.GlobeIndependentTranslucency(viewer)
  // 云层对象
  let cloudLayer = null
  // 下雨效果
  let rainStage = null
  // 下雪效果
  let snowStage = null
  // 起雾效果
  let fogStage = null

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
    () => state.statusbar,
    val => {
      setStatusbar(val)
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

  watch(
    () => state.lighting,
    val => {
      setLighting(val)
    }
  )

  watch(
    () => state.lightMode,
    val => {
      setLightMode(val)
    }
  )

  watch(
    () => state.lightColor,
    val => {
      setLightColor(val)
    }
  )

  watch(
    () => state.lightIntensity,
    val => {
      setLightIntensity(val)
    }
  )

  watch(
    () => state.sun,
    val => {
      setSun(val)
    }
  )

  watch(
    () => state.moon,
    val => {
      setMoon(val)
    }
  )

  watch(
    () => state.skyBox,
    val => {
      setSkyBox(val)
    }
  )
  watch(
    () => state.cloud,
    val => {
      setCloud(val)
    }
  )

  watch(
    () => state.cloudParams,
    val => {
      setCloudParams(val)
    },
    {
      deep: true
    }
  )

  watch(
    () => state.rain,
    val => {
      setRain(val)
    }
  )

  watch(
    () => state.rainParams,
    val => {
      setRainParams(val)
    },
    {
      deep: true
    }
  )

  watch(
    () => state.snow,
    val => {
      setSnow(val)
    }
  )

  watch(
    () => state.snowParams,
    val => {
      setSnowParams(val)
    },
    {
      deep: true
    }
  )

  watch(
    () => state.fog,
    val => {
      setFog(val)
    }
  )

  watch(
    () => state.fogParams,
    val => {
      setFogParams(val)
    },
    {
      deep: true
    }
  )

  watch(
    () => state.fogEffect,
    val => {
      setFogEffect(val)
    }
  )

  watch(
    () => state.fogEffectParams,
    val => {
      setFogEffectParams(val)
    },
    {
      deep: true
    }
  )

  watch(
    () => state.blackAndWhite,
    val => {
      setBlackAndWhite(val)
    }
  )

  watch(
    () => state.nightVision,
    val => {
      setNightVision(val)
    }
  )

  watch(
    () => state.bloom,
    val => {
      setBloom(val)
    }
  )

  watch(
    () => state.bloomBrightness,
    val => {
      setBloomBrightness(val)
    }
  )

  watch(
    () => state.bloomContrast,
    val => {
      setBloomContrast(val)
    }
  )

  onMounted(() => {
    initState()
    init()
  })

  onActivated(() => {
    refresh()
  })

  /**
   * 初始化state: 先从viewer获取引擎状态,再用props覆盖
   */
  function initState() {
    // 先调用refresh获取引擎自身的状态
    refresh()

    // 然后只用props中实际提供的值(不是undefined)来覆盖
    if (props.earth !== undefined) state.earth = props.earth
    if (props.skyAtmosphere !== undefined) state.skyAtmosphere = props.skyAtmosphere
    if (props.shadow !== undefined) state.shadow = props.shadow
    if (props.depthTest !== undefined) state.depthTest = props.depthTest
    if (props.fps !== undefined) state.fps = props.fps
    if (props.timeline !== undefined) state.timeline = props.timeline
    if (props.compass !== undefined) state.compass = props.compass
    if (props.zoom !== undefined) state.zoom = props.zoom
    if (props.statusbar !== undefined) state.statusbar = props.statusbar
    if (props.viewMode !== undefined) state.viewMode = props.viewMode
    if (props.colorCorrection !== undefined) state.colorCorrection = props.colorCorrection
    if (props.brightness !== undefined) state.brightness = props.brightness
    if (props.contrast !== undefined) state.contrast = props.contrast
    if (props.hue !== undefined) state.hue = props.hue
    if (props.saturation !== undefined) state.saturation = props.saturation
    if (props.exposure !== undefined) state.exposure = props.exposure
    if (props.fov !== undefined) state.fov = props.fov
    if (props.lighting !== undefined) state.lighting = props.lighting
    if (props.lightMode !== undefined) state.lightMode = props.lightMode
    if (props.lightColor !== undefined) state.lightColor = props.lightColor
    if (props.lightIntensity !== undefined) state.lightIntensity = props.lightIntensity
    if (props.sun !== undefined) state.sun = props.sun
    if (props.moon !== undefined) state.moon = props.moon
    if (props.skyBox !== undefined) state.skyBox = props.skyBox
    if (props.fogEffect !== undefined) state.fogEffect = props.fogEffect
    if (props.fogEffectParams !== undefined) state.fogEffectParams = { ...props.fogEffectParams }
    if (props.bloom !== undefined) state.bloom = props.bloom
    if (props.bloomBrightness !== undefined) state.bloomBrightness = props.bloomBrightness
    if (props.bloomContrast !== undefined) state.bloomContrast = props.bloomContrast
  }

  /**
   * 初始化
   */
  function init() {
    setEarth(state.earth)
    setSkyAtmosphere(state.skyAtmosphere)
    setShadow(state.shadow)
    setDepthTest(state.depthTest)
    setFPS(state.fps)
    setTimeline(state.timeline)
    setCompass(state.compass)
    setZoom(state.zoom)
    setStatusbar(state.statusbar)
    setViewMode(state.viewMode)
    setColorCorrection(state.colorCorrection)
    setBrightness(state.brightness)
    setContrast(state.contrast)
    setHue(state.hue)
    setSaturation(state.saturation)
    setExposure(state.exposure)
    setAdaptiveTransparency(state.adaptiveTransparency)
    setAdaptiveTransparencyParams(state.adaptiveTransparencyParams)
    setUnderground(state.underground)
    setUndergroundParams(state.undergroundParams)
    setFOV(state.fov)
    setLighting(state.lighting)
    setLightMode(state.lightMode)
    setLightColor(state.lightColor)
    setLightIntensity(state.lightIntensity)
    setSun(state.sun)
    setMoon(state.moon)
    setSkyBox(state.skyBox)
    setCloud(state.cloud)
    setCloudParams(state.cloudParams)
    setRain(state.rain)
    setRainParams(state.rainParams)
    setSnow(state.snow)
    setSnowParams(state.snowParams)
    setFog(state.fog)
    setFogParams(state.fogParams)
    setFogEffect(state.fogEffect)
    setFogEffectParams(state.fogEffectParams)
    setBlackAndWhite(state.blackAndWhite)
    setNightVision(state.nightVision)
    setBloom(state.bloom)
    setBloomBrightness(state.bloomBrightness)
    setBloomContrast(state.bloomContrast)
  }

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
    state.statusbar = getStatusbar()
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
    state.lighting = getLighting()
    state.lightMode = getLightMode()
    state.lightColor = getLightColor()
    state.lightIntensity = getLightIntensity()
    state.sun = getSun()
    state.moon = getMoon()
    state.skyBox = getSkyBox()
    state.cloud = getCloud()
    state.cloudParams = getCloudParams()
    state.rain = getRain()
    state.rainParams = getRainParams()
    state.snow = getSnow()
    state.snowParams = getSnowParams()
    state.fog = getFog()
    state.fogParams = getFogParams()
    state.fogEffect = getFogEffect()
    state.fogEffectParams = getFogEffectParams()
    state.blackAndWhite = getBlackAndWhite()
    state.nightVision = getNightVision()
    state.bloom = getBloom()
    state.bloomBrightness = getBloomBrightness()
    state.bloomContrast = getBloomContrast()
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
    return cloneDeep(state)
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
        createTimeline()
      } else {
        destroyTimeline()
      }
    }
  }

  function getTimeline() {
    return isTimelineVisible()
  }

  function setCompass(config) {
    if (config !== undefined) {
      if (viewer.cesiumNavigation) {
        viewer.cesiumNavigation.destroy()
      }
      if (config === true || state.zoom === true) {
        const options = { enableCompass: config, enableZoomControls: state.zoom || false }
        viewer.createNavigationTool(options)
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

  function setStatusbar(config) {
    if (config !== undefined) {
      if (config) {
        if (!isStatusbarVisible(viewer)) {
          createStatusbar(Cesium, viewer, false)
        }
      } else {
        destroyStatusbar(viewer)
      }
    }
  }

  function getStatusbar() {
    return isStatusbarVisible(viewer)
  }

  function setViewMode(config) {
    if (config !== undefined) {
      if (config === '2D') {
        viewer.scene.mode = Cesium.SceneMode.SCENE2D
      } else if (config === '3D') {
        viewer.scene.mode = Cesium.SceneMode.SCENE3D
      } else if (config === '2.5D') {
        viewer.scene.mode = Cesium.SceneMode.COLUMBUS_VIEW
      }
    }
  }

  function getViewMode() {
    if (viewer.scene.mode === Cesium.SceneMode.SCENE2D) {
      return '2D'
    } else if (viewer.scene.mode === Cesium.SceneMode.SCENE3D) {
      return '3D'
    } else if (viewer.scene.mode === Cesium.SceneMode.COLUMBUS_VIEW) {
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
      viewer.camera.frustum.fov = Cesium.Math.toRadians(config)
    }
  }

  function getFOV() {
    return Math.round(Cesium.Math.toDegrees(viewer.camera.frustum.fov))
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

      _updateAdaptiveTransparency()
    }
  }

  function getAdaptiveTransparency() {
    return state.adaptiveTransparency
  }

  function setAdaptiveTransparencyParams(config) {
    if (config !== undefined) {
      if (config.adaptiveTransparency) {
        _updateAdaptiveTransparency()
      }
    }
  }

  function getAdaptiveTransparencyParams() {
    return {
      distanceNear: state.adaptiveTransparencyParams?.distanceNear,
      distanceFar: state.adaptiveTransparencyParams?.distanceFar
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

      _updateUnderground()
    }
  }

  function getUnderground() {
    return state.underground
  }

  function setUndergroundParams(config) {
    if (config !== undefined) {
      if (config.surfaceTransparency) {
        _updateUnderground()
      }
    }
  }

  function getUndergroundParams() {
    return {
      surfaceTransparency: state.undergroundParams?.surfaceTransparency,
      imageryAlphaIndependent: state.undergroundParams?.imageryAlphaIndependent
    }
  }

  function setLighting(config) {
    if (config !== undefined) {
      viewer.scene.globe.enableLighting = config
    }
  }

  function getLighting() {
    return viewer.scene.globe.enableLighting
  }

  function setLightMode(config) {
    if (config !== undefined) {
      viewer.scene.globe.lightingMode = Cesium.LightingMode[config]
    }
  }

  function getLightMode() {
    if (viewer.scene.globe.lightingMode === Cesium.LightingMode['DAYNIGHT_SHADING']) {
      return 'DAYNIGHT_SHADING'
    } else {
      return 'VERTEX_LIGHTING'
    }
  }

  function setLightColor(config) {
    if (config !== undefined) {
      viewer.scene.light.color = Cesium.Color.fromCssColorString(config)
    }
  }

  function getLightColor() {
    return viewer.scene.light.color.toCssColorString()
  }

  function setLightIntensity(config) {
    if (config !== undefined) {
      viewer.scene.light.intensity = config
    }
  }

  function getLightIntensity() {
    return viewer.scene.light.intensity
  }

  function setSun(config) {
    if (config !== undefined) {
      viewer.scene.sun.show = config
    }
  }

  function getSun() {
    return viewer.scene.sun.show
  }

  function setMoon(config) {
    if (config !== undefined) {
      viewer.scene.moon.show = config
    }
  }

  function getMoon() {
    return viewer.scene.moon.show
  }

  function setSkyBox(config) {
    if (config !== undefined) {
      viewer.scene.skyBox.show = config
    }
  }

  function getSkyBox() {
    return viewer.scene.skyBox.show
  }

  function setCloud(config) {
    if (config !== undefined) {
      _updateCloud()
    }
  }

  function getCloud() {
    return state.cloud
  }

  function setCloudParams(config) {
    if (config !== undefined) {
      _updateCloud()
    }
  }

  function getCloudParams() {
    return {
      speed: state.cloudParams?.speed
    }
  }

  function setRain(config) {
    if (config !== undefined) {
      _updateRain()
    }
  }

  function getRain() {
    return state.rain
  }

  function setRainParams(config) {
    if (config !== undefined) {
      _updateRain()
    }
  }

  function getRainParams() {
    return {
      speed: state.rainParams?.speed,
      alpha: state.rainParams?.alpha,
      angle: state.rainParams?.angle,
      rainLength: state.rainParams?.rainLength,
      factor: state.rainParams?.factor
    }
  }

  function setSnow(config) {
    if (config !== undefined) {
      _updateSnow()
    }
  }

  function getSnow() {
    return state.snow
  }

  function setSnowParams(config) {
    if (config !== undefined) {
      _updateSnow()
    }
  }

  function getSnowParams() {
    return {
      size: state.snowParams?.size,
      scale: state.snowParams?.scale
    }
  }

  function setFog(config) {
    if (config !== undefined) {
      _updateFog()
    }
  }

  function getFog() {
    return state.fog
  }

  function setFogParams(config) {
    if (config !== undefined) {
      _updateFog()
    }
  }

  function getFogParams() {
    return {
      alpha: state.fogParams?.alpha,
      fogcolor: state.fogParams?.fogcolor
    }
  }

  function setFogEffect(config) {
    if (config !== undefined) {
      viewer.scene.fog.enabled = config
    }
  }

  function getFogEffect() {
    return viewer.scene.fog.enabled
  }

  function setFogEffectParams(config) {
    if (config !== undefined) {
      if (config.density) {
        viewer.scene.fog.density = config.density
      }
    }
  }

  function getFogEffectParams() {
    return {
      density: viewer.scene.fog.density
    }
  }

  function setBlackAndWhite(config) {
    if (config !== undefined) {
      if (config) {
        _removeStageByName('czm_black_and_white')

        viewer.scene.postProcessStages.add(Cesium.PostProcessStageLibrary.createBlackAndWhiteStage())
      } else {
        _removeStageByName('czm_black_and_white')
      }
    }
  }

  function getBlackAndWhite() {
    return state.blackAndWhite
  }

  function setNightVision(config) {
    if (config !== undefined) {
      if (config) {
        _removeStageByName('czm_night_vision')

        viewer.scene.postProcessStages.add(Cesium.PostProcessStageLibrary.createNightVisionStage())
      } else {
        _removeStageByName('czm_night_vision')
      }
    }
  }

  function getNightVision() {
    return state.nightVision
  }

  function setBloom(config) {
    if (config !== undefined) {
      viewer.scene.postProcessStages.bloom.enabled = config
    }
  }

  function getBloom() {
    return viewer.scene.postProcessStages.bloom.enabled
  }

  function setBloomBrightness(config) {
    if (config !== undefined) {
      viewer.scene.postProcessStages.bloom.uniforms.brightness = config
    }
  }

  function getBloomBrightness() {
    return viewer.scene.postProcessStages.bloom.uniforms.brightness
  }

  function setBloomContrast(config) {
    if (config !== undefined) {
      viewer.scene.postProcessStages.bloom.uniforms.contrast = config
    }
  }

  function getBloomContrast() {
    return viewer.scene.postProcessStages.bloom.uniforms.contrast
  }

  /**
   * 更新自适应透明度
   */
  function _updateAdaptiveTransparency() {
    const { imageryLayers } = globalIndependentTranslucency

    // imageryLayers数组的长度大于0时，表示开启图层透明度独立控制，使用globeFaceAlphaByDistance设置地表自适应透明的值
    if (imageryLayers.length > 0) {
      globalIndependentTranslucency.globeFaceAlphaByDistance = new Cesium.NearFarScalar(
        state.adaptiveTransparencyParams.distanceNear,
        0,
        state.adaptiveTransparencyParams.distanceFar,
        1
      )
    }
    // 否则，使用frontFaceAlphaByDistance设置地表自适应透明的值
    else {
      globalIndependentTranslucency.frontFaceAlphaByDistance = new Cesium.NearFarScalar(
        state.adaptiveTransparencyParams.distanceNear,
        0,
        state.adaptiveTransparencyParams.distanceFar,
        1
      )
    }
  }

  /**
   * 更新地表透明度
   * @returns
   */
  function _updateUnderground() {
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

  function _updateCloud() {
    if (state.cloud === undefined || state.cloudParams.speed === undefined) {
      return
    }

    // 先删除云层
    if (cloudLayer) {
      cloudLayer.removeGlobeClouds()
      cloudLayer = null
    }

    // 如果云层开启，则添加云层
    if (state.cloud) {
      cloudLayer = new Cesium.GlobeEffect(viewer, {
        cloudsDuration: state.cloudParams.speed * 1000,
        cloudsImgSource: Cesium.buildModuleUrl('MapGIS/Assets/Images/clouds.png')
      })
      cloudLayer.addGlobeClouds()
    }
  }

  /**
   * 更新下雨效果
   */
  function _updateRain() {
    if (state.rain === undefined || state.rainParams === undefined) {
      return
    }

    const options = {
      ...state.rainParams,
      viewer
    }

    // 先删除雨
    if (rainStage) {
      viewer.scene.postProcessStages.remove(rainStage)
      rainStage = null
    }

    // 如果下雨开启，则添加雨
    if (state.rain) {
      rainStage = zondy.cesium.PostProcessStageLibrary.createRainStage(options)
      viewer.scene.postProcessStages.add(rainStage)
    }
  }

  /**
   * 更新下雪效果
   */
  function _updateSnow() {
    if (state.snow === undefined || state.snowParams === undefined) {
      return
    }

    const options = {
      ...state.snowParams,
      viewer
    }

    // 先删除雪
    if (snowStage) {
      viewer.scene.postProcessStages.remove(snowStage)
      snowStage = null
    }

    // 如果下雪开启，则添加雪
    if (state.snow) {
      snowStage = zondy.cesium.PostProcessStageLibrary.createSnowStage(options)
      viewer.scene.postProcessStages.add(snowStage)
    }
  }

  /**
   * 更新起雾效果
   */
  function _updateFog() {
    if (state.fog === undefined || state.fogParams === undefined) {
      return
    }

    const options = {
      ...state.fogParams,
      fogcolor: Cesium.Color.fromCssColorString(state.fogParams.fogcolor),
      viewer
    }

    // 先删除雾
    if (fogStage) {
      viewer.scene.postProcessStages.remove(fogStage)
      fogStage = null
    }

    // 如果起雾开启，则添加雾
    if (state.fog) {
      fogStage = zondy.cesium.PostProcessStageLibrary.createFogStage(options)
      viewer.scene.postProcessStages.add(fogStage)
    }
  }

  /**
   * 移除对应名称的PostProcessStage
   * @param name 名称
   */
  function _removeStageByName(name) {
    const targetStage = viewer.scene.postProcessStages.getStageByName(name)
    if (targetStage) {
      viewer.scene.postProcessStages.remove(targetStage)
    }
  }

  return { setSettingConfig, getSettingConfig, ...toRefs(state) }
}
