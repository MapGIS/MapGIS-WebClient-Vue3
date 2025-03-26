import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import TerrainInundation from '../terrain-inundation.vue'

describe('terrain-inundation.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(TerrainInundation)

    expect(wrapper.classes()).toContain('mapgis-3d-terrain-inundation')
  })
})
