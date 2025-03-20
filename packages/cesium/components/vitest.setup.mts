import { mount } from '@vue/test-utils'
import 'vitest-canvas-mock'
import '@mapgis/webclient-cesium-plugin'
import WebScene from './web-scene/web-scene.vue'

globalThis.renderWrapper = (component, options) => {
  let resolveLoad
  const loadPromise = new Promise(resolve => {
    resolveLoad = resolve
  })

  const wrapper = mount(WebScene, {
    props: { libPath: 'http://192.168.82.91:8086/static/libs/cdn/cesium-10.7.2.10/Cesium.js' },
    slots: { default: component },
    on: {
      load: () => {
        if (resolveLoad) {
          resolveLoad()
        }
      }
    },
    ...options
  })

  return { wrapper, loadPromise }
}
