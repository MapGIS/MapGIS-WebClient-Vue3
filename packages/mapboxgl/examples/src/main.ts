import { createApp } from 'vue'
import { createPinia } from 'pinia'
import Antd from 'ant-design-vue'
import MapGISUIComponents from '@mapgis/webclient-vue3-ui-components'
import MapGISCommonComponents from '@mapgis/webclient-vue3-common-components'
import MapGISMapboxGLComponents from '@mapgis/webclient-vue3-mapboxgl-components'

import App from './App.vue'

import 'ant-design-vue/dist/reset.css'
import './global.less'

createApp(App)
  .use(createPinia())
  .use(Antd)
  .use(MapGISUIComponents)
  .use(MapGISCommonComponents)
  .use(MapGISMapboxGLComponents)
  .mount('#app')
