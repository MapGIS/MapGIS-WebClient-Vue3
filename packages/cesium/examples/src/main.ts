import { createApp } from 'vue'
import { createPinia } from 'pinia'
import Antd from 'ant-design-vue'
import MapGISUIComponents from '@mapgis/webclient-vue3-ui-components'
import MapGISCesiumComponents from '@mapgis/webclient-vue3-cesium-components'
import MapGISCommonComponents from '@mapgis/webclient-vue3-common-components'

import App from './App.vue'

import 'ant-design-vue/dist/reset.css'
import './global.less'

import dragDirective from './utils/drag'

function start() {
  const app = createApp(App)

  app.use(createPinia())
  app.use(Antd)
  app.use(MapGISUIComponents)
  app.use(MapGISCesiumComponents)
  app.use(MapGISCommonComponents)

  dragDirective(app)

  app.mount('#app')
}

start()
