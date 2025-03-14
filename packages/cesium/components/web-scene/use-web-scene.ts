import { ref, computed, watch, provide, onMounted } from 'vue'
import type { SetupContext } from 'vue'
import type { WebSceneProps, WebSceneEmits } from './types'
import { Point } from '@mapgis/webclient-common'
import { SceneViewCesium } from '@mapgis/webclient-cesium-plugin'

export const useWebScene = (props: WebSceneProps, emit: SetupContext<WebSceneEmits>['emit']) => {
  const initialized = ref(false)
  const viewer = ref(undefined)
  const sceneView = ref(undefined)
  const selfCenter = ref<Point>(undefined)

  provide(
    'viewer',
    computed(() => viewer)
  )
  provide(
    'sceneView',
    computed(() => sceneView)
  )

  watch(
    () => props.center,
    () => {
      if (props.center instanceof Array) {
        selfCenter.value = new Point({ coordinates: props.center })
      } else {
        selfCenter.value = props.center
      }
      if (sceneView.value) {
        sceneView.value.setCenter(selfCenter.value)
      }
    },
    { immediate: true }
  )

  watch(
    () => props.map,
    val => {
      if (!val) return
      if (sceneView.value) {
        sceneView.value.setMap(val)
      }
    }
  )

  watch(
    () => props.extent,
    val => {
      if (sceneView.value) {
        sceneView.value.setExtent(val)
      }
    }
  )

  onMounted(() => {
    if (props.libPath) {
      loadCesiumLib(props.libPath).then(() => {
        init()
      })
    } else {
      init()
    }
  })

  function init() {
    sceneView.value = new SceneViewCesium({
      ...props,
      center: selfCenter.value,
      viewId: props.viewId
    })
    viewer.value = sceneView.value.getInnerView()
    window['viewer'] = viewer
    initialized.value = true
    // 发送已加载事件
    emit('load', {
      viewer: viewer.value,
      sceneView: sceneView.value
    })
  }

  function loadCesiumLib(libPath) {
    if (!globalThis.Cesium) {
      const loadLibs = []

      const dirName = dirname(libPath)

      loadLibs.push(libPath)
      loadLibs.push(`${dirName}/Widgets/widgets.css`)
      loadLibs.push(`${dirName}/MapGIS/css/mapgis.css`)

      const scriptLoadPromises = []
      loadLibs.forEach(url => {
        const cssExpr = new RegExp('\\.css')
        if (cssExpr.test(url)) {
          scriptLoadPromises.push(loadLink(url))
        } else {
          scriptLoadPromises.push(loadScript(url))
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

  function loadScript(src) {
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

  function loadLink(src) {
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

  function dirname(path) {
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
