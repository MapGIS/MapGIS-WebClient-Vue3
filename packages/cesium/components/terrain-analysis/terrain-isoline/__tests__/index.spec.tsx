import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import TerrainIsoline from '../terrain-isoline.vue'

describe('terrain-isoline.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(TerrainIsoline)

    expect(wrapper.classes()).toContain('mapgis-3d-terrain-isoline')
  })
})
