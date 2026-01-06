import { ref, watch, provide, onMounted, onUnmounted, markRaw, shallowRef } from 'vue'
import type { SetupContext } from 'vue'
import type { WebSceneProps, WebSceneEmits } from './types'
import { zondy, Point } from '@mapgis/webclient-common'
import { SceneViewCesium } from '@mapgis/webclient-cesium-plugin'
import { useStatusbar } from '@mapgis/webclient-vue3-cesium-hooks'

export const useWebScene = (props: WebSceneProps, emit: SetupContext<WebSceneEmits>['emit']) => {
  const { createStatusbar } = useStatusbar()

  const initialized = ref(false)
  const selfCenter = ref<Point>(undefined)
  let viewer
  let sceneViewCesium

  // 在 setup 顶层定义响应式引用
  const zondyRef = shallowRef(null)
  const cesiumRef = shallowRef(null)
  const viewerRef = shallowRef(null)
  const sceneViewCesiumRef = shallowRef(null)
  const mapRef = shallowRef(null)

  // 提供依赖注入
  provide('zondy', zondyRef)
  provide('Cesium', cesiumRef)
  provide('viewer', viewerRef)
  provide('sceneViewCesium', sceneViewCesiumRef)
  provide('map', mapRef)

  watch(
    () => props.center,
    () => {
      if (props.center instanceof Array) {
        selfCenter.value = new Point({ coordinates: props.center })
      } else {
        selfCenter.value = props.center
      }
      if (sceneViewCesium) {
        sceneViewCesium.setCenter(selfCenter.value)
      }
    },
    { immediate: true }
  )

  watch(
    () => props.map,
    val => {
      if (!val) return
      if (sceneViewCesium) {
        sceneViewCesium.setMap(val)
      }
    }
  )

  watch(
    () => props.extent,
    val => {
      if (sceneViewCesium) {
        sceneViewCesium.setExtent(val)
      }
    }
  )

  watch(
    () => props.scale,
    val => {
      if (sceneViewCesium) {
        sceneViewCesium.setScale(val)
      }
    }
  )

  watch(
    () => props.zoom,
    val => {
      if (sceneViewCesium) {
        sceneViewCesium.setZoom(val)
      }
    }
  )

  onMounted(() => {
    if (props.libPath) {
      _loadCesiumLib(props.libPath).then(() => {
        init()
      })
    } else {
      init()
    }
  })

  onUnmounted(() => {
    if (sceneViewCesium) {
      sceneViewCesium.destroy()
      sceneViewCesium = null
    }
  })

  function init() {
    sceneViewCesium = new SceneViewCesium({
      ...props,
      map: props.map,
      center: selfCenter.value,
      viewId: props.viewId
    })
    viewer = sceneViewCesium.getInnerView()

    // 标记为非响应式
    markRaw(viewer)

    // 挂载在window上
    window['viewer'] = viewer

    // 更新响应式引用的值
    zondyRef.value = zondy
    cesiumRef.value = globalThis.Cesium
    viewerRef.value = viewer
    sceneViewCesiumRef.value = sceneViewCesium
    mapRef.value = sceneViewCesium.map

    // 初始化状态栏
    if (props.statusbar) {
      createStatusbar(globalThis.Cesium, viewer)
    }

    // 完成初始化
    initialized.value = true

    // 发送已加载事件
    emit('load', {
      zondy,
      Cesium: globalThis.Cesium,
      viewer,
      sceneViewCesium,
      map: sceneViewCesium.map
    })
  }

  function _loadCesiumLib(libPath) {
    if (!globalThis.Cesium) {
      const loadLibs = []

      const dirName = _dirname(libPath)

      loadLibs.push(libPath)
      loadLibs.push(`${dirName}/Widgets/widgets.css`)

      const scriptLoadPromises = []
      loadLibs.forEach(url => {
        const cssExpr = new RegExp('\\.css')
        if (cssExpr.test(url)) {
          scriptLoadPromises.push(_loadLink(url))
        } else {
          scriptLoadPromises.push(_loadScript(url))
        }
      })

      return Promise.all(scriptLoadPromises).then(() => {
        if (globalThis.Cesium) {
          return globalThis.Cesium
        }
      })
    } else {
      return Promise.resolve(globalThis.Cesium)
    }
  }

  function _loadScript(src) {
    const $script = document.createElement('script')
    $script.async = false
    $script.src = src
    document.body.appendChild($script)
    return new Promise(resolve => {
      $script.onload = () => {
        resolve(true)
      }
    })
  }

  function _loadLink(src) {
    const $link = document.createElement('link')
    $link.rel = 'stylesheet'
    $link.href = src
    document.head.appendChild($link)
    return new Promise(resolve => {
      $link.onload = () => {
        resolve(true)
      }
    })
  }

  function _dirname(path) {
    if (typeof path !== 'string') path = path + ''
    if (path.length === 0) return '.'
    let code = path.charCodeAt(0)
    const hasRoot = code === 47 /* / */
    let end = -1
    let matchedSlash = true
    for (let i = path.length - 1; i >= 1; --i) {
      code = path.charCodeAt(i)
      if (code === 47 /* / */) {
        if (!matchedSlash) {
          end = i
          break
        }
      } else {
        // We saw the first non-path separator
        matchedSlash = false
      }
    }

    if (end === -1) return hasRoot ? '/' : '.'
    if (hasRoot && end === 1) {
      // return '//';
      // Backwards-compat fix:
      return '/'
    }
    return path.slice(0, end)
  }

  return { initialized }
}
