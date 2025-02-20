import { addons } from '@storybook/manager-api'
import { create, themes } from '@storybook/theming'

addons.setConfig({
  theme: create({
    base: 'dark',
    brandTitle: 'MapGIS WebClient Vue UI',
    brandUrl: 'https://github.com/MapGIS/WebClient-Vue.git'
  })
})
