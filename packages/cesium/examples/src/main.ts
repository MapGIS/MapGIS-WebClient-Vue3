import { createApp } from 'vue'
import { createPinia } from 'pinia'
import Antd from 'ant-design-vue'
import MapGISUIComponents from '@mapgis/client-vue-ui-components'
import MapGISCesiumComponents from '@mapgis/client-vue-cesium-components'

import App from './App.vue'

import 'ant-design-vue/dist/reset.css'
import './global.less'

createApp(App).use(createPinia()).use(Antd).use(MapGISUIComponents).use(MapGISCesiumComponents).mount('#app')
