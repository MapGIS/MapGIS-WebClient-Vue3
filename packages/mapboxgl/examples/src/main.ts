import { createApp } from 'vue'
import { createPinia } from 'pinia'

import Antd from 'ant-design-vue'
import MapGISUIComponents from '@mapgis/webclient-vue3-ui-components'
import MapGISCommonComponents from '@mapgis/webclient-vue3-common-components'
import MapGISMapboxGLComponents from '@mapgis/webclient-vue3-mapboxgl-components'

import App from './App.vue'

import 'ant-design-vue/dist/reset.css'
import './global.less'

import dragDirective from './utils/drag'

function start() {
  const app = createApp(App)

  app.use(createPinia())
  app.use(Antd)
  app.use(MapGISUIComponents)
  app.use(MapGISCommonComponents)
  app.use(MapGISMapboxGLComponents)

  dragDirective(app)

  app.mount('#app')
}

start()
