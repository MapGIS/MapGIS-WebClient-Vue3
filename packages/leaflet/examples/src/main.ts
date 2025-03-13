import { createApp } from 'vue'
import { createPinia } from 'pinia'
import Antd from 'ant-design-vue'
import MapGISUIComponents from '@mapgis/client-vue-ui-components'
import MapGISLeafletComponents from '@mapgis/client-vue-leaflet-components'

import App from './App.vue'

import 'ant-design-vue/dist/reset.css'
import './global.less'

createApp(App).use(createPinia()).use(Antd).use(MapGISUIComponents).use(MapGISLeafletComponents).mount('#app')
