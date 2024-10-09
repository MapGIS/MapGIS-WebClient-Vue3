import type { App, Plugin } from 'vue'
import { version } from '../../package.json'

import Aaa from './aaa'

const components: Plugin[] = [Aaa]

const install = (app: App, options = {}) => {
  components.forEach(component => {
    app.use(component, options)
  })
}

export { Aaa }

export default {
  version,
  install
}
