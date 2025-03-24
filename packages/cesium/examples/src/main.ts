import { createApp } from 'vue'
import { createPinia } from 'pinia'
import Antd from 'ant-design-vue'
import MapGISUIComponents from '@mapgis/client-vue-ui-components'
import MapGISCesiumComponents from '@mapgis/client-vue-cesium-components'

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

  dragDirective(app)

  app.mount('#app')
}

start()
