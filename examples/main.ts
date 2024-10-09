import { createApp } from 'vue'
import App from './App.vue'
import { Aaa } from '../src'

const app = createApp(App)

app.use(Aaa)

app.mount('#app')
