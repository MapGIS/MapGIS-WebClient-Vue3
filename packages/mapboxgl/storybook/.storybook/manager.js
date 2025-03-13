import { addons } from '@storybook/manager-api'
import { create, themes } from '@storybook/theming'

addons.setConfig({
  showPanel: false,
  theme: create({
    base: 'dark',
    brandTitle: 'MapGIS Client Vue MapboxGL',
    brandUrl: 'https://github.com/MapGIS/WebClient-Vue.git'
  })
})
