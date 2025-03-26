import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import TerrainEarthwork from '../terrain-earthwork.vue'

describe('terrain-earthwork.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(TerrainEarthwork)

    expect(wrapper.classes()).toContain('mapgis-3d-terrain-earthwork')
  })
})
