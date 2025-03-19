import type { App, Plugin } from 'vue'

import WebScene from './web-scene'
import SceneSetting from './scene/scene-setting'
// 🛑🛑🛑 AUTO_IMPORT_PLACEHOLDER - DO NOT DELETE OR MODIFY 🛑🛑🛑

const INSTALLED_KEY = Symbol('INSTALLED_KEY')

const components: Plugin[] = [
  WebScene,
  SceneSetting
  // 🛑🛑🛑 AUTO_COMPONENTS_PLACEHOLDER - DO NOT DELETE OR MODIFY 🛑🛑🛑
]

const install = (app: App, options = {}) => {
  if (app[INSTALLED_KEY]) return
  app[INSTALLED_KEY] = true

  components.forEach(component => {
    app.use(component, options)
  })
}

if (typeof window !== 'undefined' && (window as any).Vue) {
  ;(window as any).MapGISUIComponents = install
}

export {
  WebScene,
  SceneSetting
  // 🛑🛑🛑 AUTO_EXPORT_PLACEHOLDER - DO NOT DELETE OR MODIFY 🛑🛑🛑
  // prettier-ignore
}

export default {
  install
}
