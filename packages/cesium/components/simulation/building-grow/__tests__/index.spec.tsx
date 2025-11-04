import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import BuildingGrow from '../building-grow.vue'

describe('building-grow.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(BuildingGrow)

    expect(wrapper.classes()).toContain('mapgis-3d-building-grow')
  })
})
