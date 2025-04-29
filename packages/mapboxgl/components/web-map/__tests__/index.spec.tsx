import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import '@mapgis/webclient-mapboxgl-plugin'
import WebMap from '../web-map.vue'

describe('web-map.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(WebMap)

    expect(wrapper.classes()).toContain('mapgis-web-map')
  })
})
