import { createApp } from 'vue'
import { createPinia } from 'pinia'

import * as Cesium from '@mapgis/cesium'
globalThis.Cesium = Cesium

import Antd from 'ant-design-vue'
import MapGISUIComponents from '@mapgis/webclient-vue3-ui-components'
import MapGISCommonComponents from '@mapgis/webclient-vue3-common-components'
import { WebScene, ModelSetting, ModelStretch, ModelTransform } from '@mapgis/webclient-vue3-cesium-components'
import { WebMap as MapboxGLWebMap } from '@mapgis/webclient-vue3-mapboxgl-components'
import { WebMap as LeafletWebMap } from '@mapgis/webclient-vue3-leaflet-components'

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
  app.use(WebScene)
  app.use(ModelSetting)
  app.use(ModelStretch)
  app.use(ModelTransform)
  app.use(MapboxGLWebMap)
  app.use(LeafletWebMap)

  dragDirective(app)

  app.mount('#app')
}

start()
