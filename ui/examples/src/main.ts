import { createApp } from 'vue'
import { createPinia } from 'pinia'
import Antd from 'ant-design-vue'
import ElementPlus from 'element-plus'
import MapGISComponents from '@mapgis/webclient-vue-ui-components'

import App from './App.vue'

import 'ant-design-vue/dist/reset.css'
import 'element-plus/dist/index.css'
import './global.less'

createApp(App).use(createPinia()).use(Antd).use(ElementPlus).use(MapGISComponents).mount('#app')
