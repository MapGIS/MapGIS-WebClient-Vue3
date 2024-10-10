import type { App, Plugin } from 'vue'

import Aaa from './aaa'

const INSTALLED_KEY = Symbol('INSTALLED_KEY')

const components: Plugin[] = [Aaa]

const install = (app: App, options = {}) => {
  if (app[INSTALLED_KEY]) return
  app[INSTALLED_KEY] = true

  components.forEach(component => {
    app.use(component, options)
  })
}

export { Aaa }

export default {
  install
}
