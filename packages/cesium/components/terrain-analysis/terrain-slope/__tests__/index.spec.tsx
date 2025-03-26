import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import TerrainSlope from '../terrain-slope.vue'

describe('terrain-slope.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(TerrainSlope)

    expect(wrapper.classes()).toContain('mapgis-3d-terrain-slope')
  })
})
