import { createApp } from 'vue'
import { createPinia } from 'pinia'

import * as Cesium from '@mapgis/cesium'
globalThis.Cesium = Cesium

import Antd from 'ant-design-vue'
import MapGISUIComponents from '@mapgis/webclient-vue3-ui-components'
import MapGISCommonComponents from '@mapgis/webclient-vue3-common-components'
import MapGISCesiumComponents from '@mapgis/webclient-vue3-cesium-components'

import App from './App.vue'

import 'ant-design-vue/dist/reset.css'
import '@mapgis/cesium/Build/Cesium/Widgets/widgets.css'
import './global.less'

import dragDirective from './utils/drag'

function start() {
  const app = createApp(App)

  app.use(createPinia())
  app.use(Antd)
  app.use(MapGISUIComponents)
  app.use(MapGISCommonComponents)
  app.use(MapGISCesiumComponents)

  dragDirective(app)

  app.mount('#app')
}

start()
