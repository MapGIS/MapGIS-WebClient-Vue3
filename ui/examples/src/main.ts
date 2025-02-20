import { createApp } from 'vue'
import Antd from 'ant-design-vue'
import { ThemeProvider, Aaa, Bbb, Lll, Mmm, Ddd, Ppp, Uuu, Vvv } from '@mapgis/webclient-vue-ui-components'

import App from './App.vue'

import 'ant-design-vue/dist/reset.css'

createApp(App)
  .use(Antd)
  .use(ThemeProvider)
  .use(Aaa)
  .use(Bbb)
  .use(Lll)
  .use(Mmm)
  .use(Ddd)
  .use(Ppp)
  .use(Uuu)
  .use(Vvv)
  .mount('#app')
