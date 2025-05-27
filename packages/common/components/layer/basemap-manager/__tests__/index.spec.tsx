import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import BasemapManager from '../basemap-manager.vue'

describe('basemap-manager.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(BasemapManager)

    expect(wrapper.classes()).toContain('mapgis-basemap-manager')
  })
})
